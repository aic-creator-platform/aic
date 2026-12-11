/* Connecting Amazon Ads (lib/server/amazon/connect.ts) against the mock Amazon: who may start it, the mock consent
   coming back through our callback with a real state, tokens stored sealed, one profile saved at once or a choice
   offered, disconnecting, and "Retry now". */
import { and, eq, like } from 'drizzle-orm';
import { afterAll, describe, expect, it } from 'vitest';
import * as s from '@/db/schema';
import {
  completeConnect,
  disconnect,
  listProfilesFor,
  queueRetry,
  returnPath,
  saveProfile,
  startConnect,
} from '@/lib/server/amazon/connect';
import type { AmazonClient } from '@/lib/server/amazon/client';
import { mockAdvertiserId, mockClient, mockProfileId } from '@/lib/server/amazon/mock';
import { violatedUnique } from '@/lib/server/amazon/pg';
import { verifyState } from '@/lib/server/amazon/state';
import { refreshContext } from '@/lib/server/amazon/tokens';
import { decryptSecret } from '@/lib/server/crypto';
import { ActionError } from '@/lib/server/viewer';
import { hasDb, testDb } from '../support/db';
import { closeAppDb, connectBrand, connection, makeBrand, makeUser } from './fixtures';

const mock = mockClient();

describe.skipIf(!hasDb)('connecting Amazon Ads', () => {
  const { db, client: pg } = testDb();
  afterAll(async () => {
    await pg.end();
    await closeAppDb();
  });

  async function brandUser(opts: Parameters<typeof makeBrand>[1] = {}) {
    const b = await makeBrand(db, opts);
    const userId = await makeUser(db, 'brand', b.id);
    return { brand: b, actor: { userId, role: 'brand' as const, sessionId: crypto.randomUUID(), brandIds: [b.id] } };
  }

  it('starts consent for the brand user’s own brand; the mock comes straight back to our callback', async () => {
    const { brand, actor } = await brandUser();
    const started = await startConnect(actor, brand.id, 'onboarding', { client: mock });
    const u = new URL(started.url);
    expect(u.origin + u.pathname).toBe('http://127.0.0.1:3999/api/amazon/callback');
    expect(u.searchParams.get('code')).toMatch(/^mock-[A-Za-z0-9_-]{16,}$/);
    expect(started.maxAgeSec).toBe(600);
    const check = await verifyState({
      cookieValue: started.cookieValue,
      state: u.searchParams.get('state'),
      sessionId: actor.sessionId,
    });
    expect(check).toEqual({ ok: true, brandId: brand.id, returnTo: 'onboarding' });
    const audits = await db
      .select()
      .from(s.auditLog)
      .where(and(eq(s.auditLog.brandId, brand.id), eq(s.auditLog.action, 'amazon.connect_start')));
    expect(audits).toHaveLength(1);
    expect(audits[0].actorUserId).toBe(actor.userId);
  });

  it('refuses another brand, and creators', async () => {
    const { actor } = await brandUser();
    const other = await makeBrand(db);
    await expect(startConnect(actor, other.id, 'settings', { client: mock })).rejects.toBeInstanceOf(ActionError);
    const creator = { userId: actor.userId, role: 'creator' as const, sessionId: actor.sessionId, brandIds: [] };
    await expect(startConnect(creator, other.id, 'settings', { client: mock })).rejects.toMatchObject({
      code: 'forbidden',
    });
    await expect(
      completeConnect(actor, other.id, 'mock-aaaaaaaaaaaaaaaaaaaa', { client: mock }),
    ).rejects.toBeInstanceOf(ActionError);
  });

  it('lets an admin connect any brand, and sends them back to that brand’s settings', async () => {
    const b = await makeBrand(db);
    const admin = {
      userId: await makeUser(db, 'admin'),
      role: 'admin' as const,
      sessionId: crypto.randomUUID(),
      brandIds: [],
    };
    await startConnect(admin, b.id, 'settings', { client: mock });
    expect(await completeConnect(admin, b.id, 'mock-' + 'a'.repeat(24), { client: mock })).toBe('connected');
    // admins come back to the brand's own Settings (opened as admin), which shows the result and the profile picker
    expect(await returnPath(admin, b.id, 'settings')).toBe('/brand/settings?as=admin');
    expect(await returnPath({ role: 'brand' }, b.id, 'settings')).toBe('/brand/settings');
    expect(await returnPath({ role: 'brand' }, b.id, 'onboarding')).toBe('/onboarding/brand');
  });

  it('stores the tokens sealed to the brand, saves the only profile with its advertiser, and queues links and a sync', async () => {
    const { brand, actor } = await brandUser();
    const status = await completeConnect(actor, brand.id, 'mock-' + 'b'.repeat(24), { client: mock });
    expect(status).toBe('connected');
    const row = await connection(db, brand.id);
    expect(row).toMatchObject({
      status: 'connected',
      profileId: mockProfileId(brand.id, 0),
      advertiserId: mockAdvertiserId(mockProfileId(brand.id, 0)),
      profileName: brand.name,
      countryCode: 'US',
      currencyCode: 'USD',
      timezone: 'America/Los_Angeles',
      connectedBy: actor.userId,
    });
    expect(row.refreshTokenEnc).not.toContain('mock-rt');
    expect(await decryptSecret(row.refreshTokenEnc!, refreshContext(brand.id))).toMatch(/^mock-rt-/);
    expect(row.accessTokenExpiresAt!.getTime()).toBeGreaterThan(Date.now() + 50 * 60_000);
    const jobs = await db
      .select({ kind: s.jobs.kind })
      .from(s.jobs)
      .where(like(s.jobs.dedupeKey, `amazon.%:${brand.id}:%`));
    expect(jobs.map((j) => j.kind).sort()).toEqual(['amazon.links-brand', 'amazon.sync']);
    const [a] = await db
      .select()
      .from(s.auditLog)
      .where(and(eq(s.auditLog.brandId, brand.id), eq(s.auditLog.action, 'amazon.connect')));
    expect(a.after).toEqual({
      status: 'connected',
      profileId: mockProfileId(brand.id, 0),
      advertiserId: mockAdvertiserId(mockProfileId(brand.id, 0)),
    });
    expect(JSON.stringify(a)).not.toMatch(/mock-rt|mock-at|v1\./);
  });

  it('offers profiles and their advertisers to choose from, and saves only ones Amazon lists', async () => {
    const { brand, actor } = await brandUser({ accountType: 'vendor' });
    expect(await completeConnect(actor, brand.id, 'mock-' + 'c'.repeat(24), { client: mock })).toBe('choose-profile');
    const pending = await connection(db, brand.id);
    expect(pending).toMatchObject({ status: 'connected', profileId: null, advertiserId: null });
    expect(
      await db
        .select()
        .from(s.jobs)
        .where(like(s.jobs.dedupeKey, `amazon.%:${brand.id}:%`)),
    ).toHaveLength(0);

    const ca = mockProfileId(brand.id, 1);
    const choices = await listProfilesFor(actor, brand.id, { client: mock });
    expect(choices.map((p) => [p.profileId, p.countryCode])).toEqual([
      [mockProfileId(brand.id, 0), 'US'],
      [ca, 'CA'],
    ]);
    expect(choices[1].advertisers).toEqual(
      [
        { id: mockAdvertiserId(ca, 0), name: brand.name },
        { id: mockAdvertiserId(ca, 1), name: brand.name + ' Home' },
      ].sort((x, y) => x.id.localeCompare(y.id)),
    );

    await expect(saveProfile(actor, brand.id, '123456', undefined, { client: mock })).rejects.toThrow(
      /isn’t on the connected/,
    );
    await expect(saveProfile(actor, brand.id, ca, undefined, { client: mock })).rejects.toThrow(
      /Choose which advertiser/,
    );
    await expect(saveProfile(actor, brand.id, ca, 'ENTITYNOPE', { client: mock })).rejects.toThrow(
      /isn’t on the chosen profile/,
    );
    // an advertiser from the other profile doesn't count either
    await expect(
      saveProfile(actor, brand.id, ca, mockAdvertiserId(mockProfileId(brand.id, 0), 1), { client: mock }),
    ).rejects.toThrow(/isn’t on the chosen profile/);

    const saved = await saveProfile(actor, brand.id, ca, mockAdvertiserId(ca, 1), { client: mock });
    expect(saved.profile.countryCode).toBe('CA');
    expect(saved.advertiser).toEqual({ id: mockAdvertiserId(ca, 1), name: brand.name + ' Home' });
    const row = await connection(db, brand.id);
    expect(row).toMatchObject({
      profileId: ca,
      advertiserId: mockAdvertiserId(ca, 1),
      countryCode: 'CA',
      currencyCode: 'CAD',
    });
    const [a] = await db
      .select()
      .from(s.auditLog)
      .where(and(eq(s.auditLog.brandId, brand.id), eq(s.auditLog.action, 'amazon.profile')));
    expect(a.after).toEqual({ profileId: ca, advertiserId: mockAdvertiserId(ca, 1), countryCode: 'CA' });
    const queued = await db
      .select({ kind: s.jobs.kind })
      .from(s.jobs)
      .where(like(s.jobs.dedupeKey, `amazon.%:${brand.id}:%`));
    expect(queued.map((j) => j.kind).sort()).toEqual(['amazon.links-brand', 'amazon.sync']);
    // the legacy Attribution profile is never offered
    await expect(
      saveProfile(actor, brand.id, mockProfileId(brand.id, 9), undefined, { client: mock }),
    ).rejects.toBeInstanceOf(ActionError);

    // reconnecting keeps the chosen profile and advertiser while Amazon still lists them
    expect(await completeConnect(actor, brand.id, 'mock-' + 'd'.repeat(24), { client: mock })).toBe('connected');
    expect(await connection(db, brand.id)).toMatchObject({ profileId: ca, advertiserId: mockAdvertiserId(ca, 1) });
  });

  it('a profile with one advertiser needs no advertiser field', async () => {
    const { brand, actor } = await brandUser();
    await completeConnect(actor, brand.id, 'mock-' + 'e'.repeat(24), { client: mock });
    const us = mockProfileId(brand.id, 0);
    const [choice] = await listProfilesFor(actor, brand.id, { client: mock });
    expect(choice.advertisers).toEqual([{ id: mockAdvertiserId(us, 0), name: brand.name }]);
    const saved = await saveProfile(actor, brand.id, us, undefined, { client: mock });
    expect(saved.advertiser.id).toBe(mockAdvertiserId(us, 0));
  });

  it('won’t connect one Amazon advertiser to two brands', async () => {
    const first = await brandUser();
    expect(await completeConnect(first.actor, first.brand.id, 'mock-' + 'f'.repeat(24), { client: mock })).toBe(
      'connected',
    );
    const held = await connection(db, first.brand.id);
    // a second brand signs in with the same Amazon account (the mock answers as it did for the first brand)
    const sameAccount: AmazonClient = {
      ...mock,
      listProfiles: (call) => mock.listProfiles({ ...call, brandId: first.brand.id }),
      getTemplateTags: (call, pubs, advertisers) =>
        mock.getTemplateTags({ ...call, brandId: first.brand.id }, pubs, advertisers),
    };
    const second = await brandUser();
    expect(
      await completeConnect(second.actor, second.brand.id, 'mock-' + 'g'.repeat(24), { client: sameAccount }),
    ).toBe('advertiser-taken');
    expect(await connection(db, second.brand.id)).toMatchObject({
      status: 'connected',
      profileId: null,
      advertiserId: null,
    });
    await expect(
      saveProfile(second.actor, second.brand.id, held.profileId!, undefined, { client: sameAccount }),
    ).rejects.toThrow(/^That Amazon advertiser is already connected to another brand on AIC\.$/);

    // the database holds the line too
    await expect(
      db
        .update(s.amazonConnections)
        .set({ profileId: held.profileId, advertiserId: held.advertiserId })
        .where(eq(s.amazonConnections.brandId, second.brand.id)),
    ).rejects.toSatisfy((e) => violatedUnique(e) === 'amazon_connections_advertiser_uq');

    // once the first brand disconnects, the second can take it
    await disconnect(first.actor, first.brand.id);
    const saved = await saveProfile(second.actor, second.brand.id, held.profileId!, undefined, { client: sameAccount });
    expect(saved.advertiser.id).toBe(held.advertiserId);
  });

  it('fails cleanly on a bad code, saving nothing', async () => {
    const { brand, actor } = await brandUser();
    expect(await completeConnect(actor, brand.id, 'not-a-mock-code', { client: mock })).toBe('failed');
    expect(await connection(db, brand.id)).toBeUndefined();
  });

  it('disconnects: the tokens are deleted, audited once, and a second disconnect is a no-op', async () => {
    const { brand, actor } = await brandUser();
    await connectBrand(db, brand.id);
    await disconnect(actor, brand.id);
    await disconnect(actor, brand.id);
    const row = await connection(db, brand.id);
    expect(row).toMatchObject({
      status: 'disconnected',
      refreshTokenEnc: null,
      accessTokenEnc: null,
      accessTokenExpiresAt: null,
    });
    const audits = await db
      .select()
      .from(s.auditLog)
      .where(and(eq(s.auditLog.brandId, brand.id), eq(s.auditLog.action, 'amazon.disconnect')));
    expect(audits).toHaveLength(1);
    await expect(saveProfile(actor, brand.id, mockProfileId(brand.id, 0), undefined, { client: mock })).rejects.toThrow(
      /Connect Amazon Ads first/,
    );
  });

  it('“Retry now” queues one sync per brand per 10 minutes', async () => {
    const { brand, actor } = await brandUser();
    await connectBrand(db, brand.id);
    const now = new Date('2026-12-07T10:01:00Z');
    await queueRetry(actor, brand.id, { now });
    await queueRetry(actor, brand.id, { now: new Date('2026-12-07T10:05:00Z') });
    const queued = await db
      .select()
      .from(s.jobs)
      .where(like(s.jobs.dedupeKey, `amazon.sync:${brand.id}:manual:%`));
    expect(queued).toHaveLength(1);
    expect(queued[0].payload).toEqual({ brandId: brand.id, trigger: 'manual' });
    await queueRetry(actor, brand.id, { now: new Date('2026-12-07T10:12:00Z') });
    expect(
      await db
        .select()
        .from(s.jobs)
        .where(like(s.jobs.dedupeKey, `amazon.sync:${brand.id}:manual:%`)),
    ).toHaveLength(2);

    const noProfile = await brandUser();
    await connectBrand(db, noProfile.brand.id, { profileId: null });
    await expect(queueRetry(noProfile.actor, noProfile.brand.id)).rejects.toThrow(/Choose the advertiser profile/);
  });
});
