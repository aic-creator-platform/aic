/* The brand REST API (app/api/v1): key auth, scoping (a key for brand A never returns brand B's rows, whatever ids
   are sent), query checks, paging, the per-key rate limit and the response headers. The route handlers are called
   directly with Request objects. */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { eq } from 'drizzle-orm';
import * as s from '@/db/schema';
import { createApiKey, revokeApiKey } from '@/lib/server/api-keys';
import { db } from '@/lib/server/db';
import { GET as campaigns } from '@/app/api/v1/campaigns/route';
import { GET as creators } from '@/app/api/v1/creators/route';
import { GET as links } from '@/app/api/v1/links/route';
import { GET as metrics } from '@/app/api/v1/metrics/route';
import { hasDb } from '../support/db';
import { closeDb, makeUser, makeWorld, sale, type World } from '../reports/fixtures';

type Handler = (r: Request) => Promise<Response>;

async function call(handler: Handler, path: string, key?: string) {
  const res = await handler(
    new Request('http://127.0.0.1:3999' + path, { headers: key ? { authorization: 'Bearer ' + key } : {} }),
  );
  return { res, body: (await res.json()) as Record<string, any> }; // eslint-disable-line @typescript-eslint/no-explicit-any
}

describe.skipIf(!hasDb)('brand API', () => {
  let a: World;
  let b: World;
  let keyA: string;
  let keyB: string;
  afterAll(closeDb);

  beforeAll(async () => {
    const admin = await makeUser('admin');
    a = await makeWorld({ names: ['Imani Brooks', 'Sadie Quinn'] });
    b = await makeWorld({ names: ['Rival Creator'] });
    keyA = (await createApiKey(admin, a.brandId, 'Warehouse')).key;
    keyB = (await createApiKey(admin, b.slug, 'Other')).key;
    await sale(a.creators[0].links.manychat, '2026-11-10', 100_00, 20);
    await sale(a.creators[1].links['link-in-bio'], '2026-11-11', 250_00, 5);
    await sale(a.creators[0].links.manychat, '2026-11-11', 50_00, 1);
    await sale(b.creators[0].links.manychat, '2026-11-10', 9_999_00, 99);
  });

  it('refuses a request with no key, a malformed header, an unknown key or a revoked key', async () => {
    for (const key of [undefined, 'aic_live_nope', 'not-a-key']) {
      const { res, body } = await call(campaigns, '/api/v1/campaigns', key);
      expect(res.status).toBe(401);
      expect(body.error.code).toBe('unauthorized');
      expect(res.headers.get('www-authenticate')).toMatch(/^Bearer/);
    }
    const res = await campaigns(
      new Request('http://x/api/v1/campaigns', { headers: { authorization: 'Basic ' + keyA } }),
    );
    expect(res.status).toBe(401);

    const admin = await makeUser('admin');
    const temp = await createApiKey(admin, a.brandId, 'Temp');
    expect((await call(campaigns, '/api/v1/campaigns', temp.key)).res.status).toBe(200);
    const [row] = await db().select({ id: s.apiKeys.id }).from(s.apiKeys).where(eq(s.apiKeys.prefix, temp.prefix));
    await revokeApiKey(admin, row.id);
    expect((await call(campaigns, '/api/v1/campaigns', temp.key)).res.status).toBe(401);
  });

  it('answers JSON with no-store and no CORS headers, and records the key’s last use', async () => {
    const { res, body } = await call(campaigns, '/api/v1/campaigns', keyA);
    expect(res.status).toBe(200);
    expect(res.headers.get('cache-control')).toBe('no-store');
    expect(res.headers.get('content-type')).toMatch(/^application\/json/);
    expect(res.headers.get('access-control-allow-origin')).toBeNull();
    expect(body.data).toHaveLength(1);
    expect(body.data[0]).toMatchObject({ id: a.campaignId, status: 'active', product: { name: 'Product' } });
    const [k] = await db()
      .select({ lastUsedAt: s.apiKeys.lastUsedAt })
      .from(s.apiKeys)
      .where(eq(s.apiKeys.brandId, a.brandId));
    expect(k.lastUsedAt).toBeInstanceOf(Date);
  });

  it('a key for brand A never returns brand B rows, even when asked for B ids', async () => {
    const c = await call(campaigns, '/api/v1/campaigns', keyA);
    expect(c.body.data.map((x: { id: string }) => x.id)).toEqual([a.campaignId]);

    const cr = await call(creators, '/api/v1/creators', keyA);
    expect(cr.body.data.map((x: { name: string }) => x.name).sort()).toEqual(['Imani Brooks', 'Sadie Quinn']);
    expect(Object.keys(cr.body.data[0])).not.toContain('email');
    expect((await call(creators, '/api/v1/creators?campaign_id=' + b.campaignId, keyA)).body.data).toEqual([]);

    const l = await call(links, '/api/v1/links?limit=200', keyA);
    expect(l.body.data).toHaveLength(6);
    expect(l.body.data.every((x: { campaignId: string }) => x.campaignId === a.campaignId)).toBe(true);
    expect((await call(links, '/api/v1/links?campaign_id=' + b.campaignId, keyA)).body.data).toEqual([]);
    expect((await call(links, '/api/v1/links?creator_id=' + b.creators[0].id, keyA)).body.data).toEqual([]);

    const m = await call(metrics, '/api/v1/metrics?from=2026-11-01&to=2026-11-30&group=creator', keyA);
    expect(m.res.status).toBe(200);
    expect(m.body.data.map((x: { creatorName: string }) => x.creatorName).sort()).toEqual([
      'Imani Brooks',
      'Sadie Quinn',
    ]);
    const viaB = await call(
      metrics,
      `/api/v1/metrics?from=2026-11-01&to=2026-11-30&creator_id=${b.creators[0].id}`,
      keyA,
    );
    expect(viaB.body.data).toEqual([]);
    const bOwn = await call(metrics, '/api/v1/metrics?from=2026-11-01&to=2026-11-30&group=placement', keyB);
    expect(bOwn.body.data).toEqual([
      expect.objectContaining({ placement: 'manychat', salesCents: 9_999_00, clicks: 99 }),
    ]);
  });

  it('sums metrics by day, placement and campaign, with final and settling sales', async () => {
    const day = await call(metrics, '/api/v1/metrics?from=2026-11-01&to=2026-11-30', keyA);
    expect(day.body.data).toEqual([
      expect.objectContaining({ day: '2026-11-10', clicks: 20, salesCents: 100_00, totalSalesCents: 100_00 + 100 }),
      expect.objectContaining({ day: '2026-11-11', clicks: 6, salesCents: 300_00 }),
    ]);
    const row = day.body.data[0];
    expect(row.finalSalesCents + row.settlingSalesCents).toBe(row.salesCents);
    expect(day.body.meta).toMatchObject({ from: '2026-11-01', to: '2026-11-30', group: 'day', currency: 'USD' });
    expect(day.body.meta.finalThrough).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    const camp = await call(metrics, '/api/v1/metrics?from=2026-11-01&to=2026-11-30&group=campaign', keyA);
    expect(camp.body.data).toEqual([
      expect.objectContaining({ campaignId: a.campaignId, campaignName: expect.any(String), salesCents: 400_00 }),
    ]);
  });

  it('checks the query: dates, the 400-day range, the group, ids, limits and cursors', async () => {
    const bad = [
      '/api/v1/metrics?from=2026-02-30&to=2026-03-01',
      '/api/v1/metrics?from=2026-11-30&to=2026-11-01',
      '/api/v1/metrics?from=2025-01-01&to=2026-02-05',
      '/api/v1/metrics?group=week',
      '/api/v1/metrics?creator_id=1;drop table brands',
      '/api/v1/metrics?cursor=%%%',
      '/api/v1/links?limit=0',
      '/api/v1/links?limit=201',
      '/api/v1/links?active=maybe',
      '/api/v1/campaigns?status=live',
      '/api/v1/campaigns?cursor=bm90IGpzb24',
    ];
    for (const path of bad) {
      const handler = path.includes('metrics') ? metrics : path.includes('links') ? links : campaigns;
      const { res, body } = await call(handler, path, keyA);
      expect(res.status, path).toBe(400);
      expect(body.error.code).toBe('invalid_request');
      expect(body.error.message).not.toMatch(/select |postgres|stack|failed query|drizzle/i);
    }
    // exactly 400 days is fine
    expect((await call(metrics, '/api/v1/metrics?from=2025-10-27&to=2026-11-30', keyA)).res.status).toBe(200);
  });

  it('pages with limit and cursor, never repeating or skipping a row', async () => {
    const seen: string[] = [];
    let cursor: string | null = null;
    let pages = 0;
    do {
      const res = await call(
        links,
        '/api/v1/links?limit=4' + (cursor ? '&cursor=' + encodeURIComponent(cursor) : ''),
        keyA,
      );
      const body = res.body as { data: { id: string }[]; nextCursor: string | null };
      seen.push(...body.data.map((x) => x.id));
      cursor = body.nextCursor;
      pages++;
    } while (cursor && pages < 10);
    expect(pages).toBe(2);
    expect(new Set(seen).size).toBe(6);
    const m1 = await call(metrics, '/api/v1/metrics?from=2026-11-01&to=2026-11-30&limit=1', keyA);
    expect(m1.body.data[0].day).toBe('2026-11-10');
    const m2 = await call(
      metrics,
      '/api/v1/metrics?from=2026-11-01&to=2026-11-30&limit=1&cursor=' + m1.body.nextCursor,
      keyA,
    );
    expect(m2.body.data[0].day).toBe('2026-11-11');
    expect(m2.body.nextCursor).toBeNull();
  });

  it('turns off an archived brand’s keys', async () => {
    const admin = await makeUser('admin');
    const w = await makeWorld();
    const { key } = await createApiKey(admin, w.brandId, 'Soon gone');
    await db().update(s.brands).set({ archivedAt: new Date() }).where(eq(s.brands.id, w.brandId));
    const { res, body } = await call(campaigns, '/api/v1/campaigns', key);
    expect(res.status).toBe(403);
    expect(body.error.code).toBe('forbidden');
  });

  it('limits each key to 120 requests a minute, answering 429 with Retry-After', async () => {
    const admin = await makeUser('admin');
    const { key } = await createApiKey(admin, a.brandId, 'Busy');
    for (let i = 0; i < 120; i++)
      expect((await call(campaigns, '/api/v1/campaigns?limit=1', key)).res.status).toBe(200);
    const { res, body } = await call(campaigns, '/api/v1/campaigns', key);
    expect(res.status).toBe(429);
    expect(body.error.code).toBe('rate_limited');
    expect(res.headers.get('retry-after')).toBe('60');
    // another key is not held up
    expect((await call(campaigns, '/api/v1/campaigns', keyA)).res.status).toBe(200);
  }, 60_000);
});
