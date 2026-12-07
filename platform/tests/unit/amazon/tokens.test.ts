/* A brand's Amazon tokens (lib/server/amazon/tokens.ts): sealed per brand, the cached access token reused while it
   lasts, refreshed when it doesn't, and a refused refresh token marks the connection expired and alerts once. */
import { and, eq, like } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import * as s from '@/db/schema';
import { AmazonAuthError, AmazonRevokedError, type AmazonClient } from '@/lib/server/amazon/client';
import { mockClient } from '@/lib/server/amazon/mock';
import { accessContext, getSession, refreshContext, withSession } from '@/lib/server/amazon/tokens';
import { decryptSecret } from '@/lib/server/crypto';
import { hasDb, testDb } from '../support/db';
import { closeAppDb, connectBrand, connection, makeBrand, makeUser } from './fixtures';

function spyClient() {
  const base = mockClient();
  const counts = { refresh: 0 };
  const client: AmazonClient = {
    ...base,
    refreshAccessToken: async (region, token) => {
      counts.refresh++;
      return base.refreshAccessToken(region, token);
    },
  };
  return { client, counts };
}

describe.skipIf(!hasDb)('amazon tokens', () => {
  const { db, client: pg } = testDb();
  beforeAll(async () => {
    await db
      .insert(s.platformSettings)
      .values({ key: 'sync-alerts', value: { enabled: true, recipients: ['ops@test.example'] } })
      .onConflictDoUpdate({
        target: s.platformSettings.key,
        set: { value: { enabled: true, recipients: ['ops@test.example'] } },
      });
  });
  afterAll(async () => {
    await pg.end();
    await closeAppDb();
  });

  it('reuses the cached access token while it has time left', async () => {
    const b = await makeBrand(db);
    await connectBrand(db, b.id, { accessToken: 'mock-at-cached', expiresAt: new Date(Date.now() + 30 * 60_000) });
    const { client, counts } = spyClient();
    const session = await getSession(b.id, { client });
    expect(session.accessToken).toBe('mock-at-cached');
    expect(session.fresh).toBe(false);
    expect(counts.refresh).toBe(0);
  });

  it('refreshes an access token that is about to expire, and stores the new one sealed to the brand', async () => {
    const b = await makeBrand(db);
    await connectBrand(db, b.id, { accessToken: 'mock-at-old', expiresAt: new Date(Date.now() + 60_000) });
    const { client, counts } = spyClient();
    const now = new Date();
    const session = await getSession(b.id, { client, now });
    expect(counts.refresh).toBe(1);
    expect(session.fresh).toBe(true);
    expect(session.accessToken).toMatch(/^mock-at-/);
    expect(session.accessToken).not.toBe('mock-at-old');
    const row = await connection(db, b.id);
    expect(row.accessTokenEnc).not.toContain(session.accessToken);
    expect(await decryptSecret(row.accessTokenEnc!, accessContext(b.id))).toBe(session.accessToken);
    expect(row.accessTokenExpiresAt!.getTime()).toBe(now.getTime() + 3600_000);
  });

  it('binds the sealed tokens to their brand: a copied value does not open on another brand', async () => {
    const a = await makeBrand(db);
    const b = await makeBrand(db);
    await connectBrand(db, a.id, { refreshToken: 'mock-rt-brand-a-secret-0001', accessToken: 'mock-at-brand-a' });
    await connectBrand(db, b.id);
    const rowA = await connection(db, a.id);
    await expect(decryptSecret(rowA.refreshTokenEnc!, refreshContext(b.id))).rejects.toThrow();
    // copy brand A's sealed tokens onto brand B's row
    await db
      .update(s.amazonConnections)
      .set({ refreshTokenEnc: rowA.refreshTokenEnc, accessTokenEnc: rowA.accessTokenEnc })
      .where(eq(s.amazonConnections.brandId, b.id));
    const err = await getSession(b.id, { client: spyClient().client }).catch((e) => e);
    expect(err.kind).toBe('config');
    expect(String(err.message)).not.toContain('mock-rt');
  });

  it('refuses a brand that is not connected', async () => {
    const b = await makeBrand(db);
    await connectBrand(db, b.id, { status: 'disconnected' });
    await expect(getSession(b.id, { client: mockClient() })).rejects.toMatchObject({ kind: 'not-connected' });
  });

  it('marks the connection expired on invalid_grant, forgets the tokens, audits and alerts once', async () => {
    const b = await makeBrand(db);
    const admin = await makeUser(db, 'admin');
    const member = await makeUser(db, 'brand', b.id);
    await connectBrand(db, b.id, { refreshToken: 'mock-rt-revoked-by-brand', accessToken: null, expiresAt: null });
    const err = await getSession(b.id, { client: mockClient() }).catch((e) => e);
    expect(err).toBeInstanceOf(AmazonRevokedError);

    const row = await connection(db, b.id);
    expect(row.status).toBe('expired');
    expect(row.refreshTokenEnc).toBeNull();
    expect(row.accessTokenEnc).toBeNull();
    expect(row.lastError).toMatch(/reconnect/);

    const audits = await db
      .select()
      .from(s.auditLog)
      .where(and(eq(s.auditLog.brandId, b.id), eq(s.auditLog.action, 'amazon.expired')));
    expect(audits).toHaveLength(1);
    const day = new Date().toISOString().slice(0, 10);
    const queued = await db
      .select({ kind: s.jobs.kind, key: s.jobs.dedupeKey, payload: s.jobs.payload })
      .from(s.jobs)
      .where(like(s.jobs.dedupeKey, `amazon.alert:expired:${b.id}:${day}:%`));
    expect(queued.map((j) => j.kind).sort()).toEqual(['discord.send', 'email.send']);
    // the email's payload is sealed, and its key names no address
    for (const j of queued) {
      expect(JSON.stringify(j.payload)).not.toContain('ops@test.example');
      expect(j.key).not.toContain('ops@test.example');
    }
    const bells = await db.select().from(s.notifications).where(eq(s.notifications.userId, admin));
    expect(bells.some((n) => n.title.includes(b.name) && n.href === '/admin/sync')).toBe(true);
    const brandBells = await db.select().from(s.notifications).where(eq(s.notifications.userId, member));
    expect(brandBells.map((n) => n.href)).toEqual(['/brand/settings']);

    // a second try finds nothing to refresh and adds no alerts
    await expect(getSession(b.id, { client: mockClient() })).rejects.toMatchObject({ kind: 'not-connected' });
    const again = await db
      .select()
      .from(s.jobs)
      .where(like(s.jobs.dedupeKey, `amazon.alert:expired:${b.id}:%`));
    expect(again).toHaveLength(2);
  });

  it('withSession refreshes once when Amazon answers 401 to a cached token', async () => {
    const b = await makeBrand(db);
    await connectBrand(db, b.id, { accessToken: 'mock-at-stale', expiresAt: new Date(Date.now() + 30 * 60_000) });
    const seen: string[] = [];
    const result = await withSession(
      b.id,
      async (s) => {
        seen.push(s.accessToken);
        if (s.accessToken === 'mock-at-stale') throw new AmazonAuthError('the publishers', 401);
        return 'ok';
      },
      { client: mockClient() },
    );
    expect(result).toBe('ok');
    expect(seen).toHaveLength(2);
    expect(seen[1]).not.toBe('mock-at-stale');
  });
});
