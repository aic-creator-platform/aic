/* The Media screens' data from what the Meta sync stores (lib/data/media.ts): a post's views per day are the gains
   between daily readings, readings past the window's end wait for tomorrow, posts count for their campaign's brand
   (or the creator's only brand when matched to none), link sales line up by day, the "didn't post" count, and who
   may see which brand or creator. The session is stood in for, since the data functions need a request. */
import { eq } from 'drizzle-orm';
import { refreshPostSummaries } from '@/lib/server/meta/summary';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import * as s from '@/db/schema';
import { addDays, rangeToday } from '@/lib/range';
import { db } from '@/lib/server/db';
import type { Viewer } from '@/lib/server/viewer';
import { hasDb, uid } from '../support/db';
import { closeDb, makeUser, makeWorld, sale, type World } from '../reports/fixtures';

const session = vi.hoisted(() => ({ viewer: null as Viewer | null }));

vi.mock('@/lib/server/viewer', async (importOriginal) => {
  const mod = await importOriginal<typeof import('@/lib/server/viewer')>();
  return {
    ...mod,
    requireActor: vi.fn(async (...roles: string[]) => {
      if (!session.viewer) throw new mod.ActionError('Your session has ended. Sign in again.', 'unauthenticated');
      if (roles.length && !roles.includes(session.viewer.role))
        throw new mod.ActionError("You don't have access to that.", 'forbidden');
      return session.viewer;
    }),
  };
});

const { getMediaData, getCreatorMediaData, countDidntPost } = await import('@/lib/data/media');

/** an Instagram login and account for a creator */
async function connect(creatorId: string): Promise<string> {
  const id = uid() + uid();
  const [l] = await db()
    .insert(s.metaLogins)
    .values({ creatorId, kind: 'instagram', metaUserId: 'ig-' + id, name: '@' + id, status: 'connected' })
    .returning({ id: s.metaLogins.id });
  const [a] = await db()
    .insert(s.socialAccounts)
    .values({ loginId: l.id, creatorId, platform: 'instagram', externalId: 'acc-' + id, name: '@acc' + id })
    .returning({ id: s.socialAccounts.id });
  return a.id;
}

/** a post on `day` (noon UTC) with lifetime view totals read on the given days */
async function post(
  accountId: string,
  creatorId: string,
  day: string,
  campaignId: string | null,
  readings: [string, number][],
): Promise<string> {
  const [p] = await db()
    .insert(s.socialPosts)
    .values({
      accountId,
      creatorId,
      platform: 'instagram',
      externalId: 'post-' + uid() + uid(),
      mediaType: 'REELS',
      caption: 'A post',
      thumbnailUrl: 'https://scontent.cdninstagram.com/v/t51/thumb.jpg',
      postedAt: new Date(day + 'T12:00:00Z'),
      lengthSec: 30,
      campaignId,
    })
    .returning({ id: s.socialPosts.id });
  for (const [d, views] of readings) {
    await db()
      .insert(s.socialPostDays)
      .values({ postId: p.id, day: d, views, reach: Math.round(views * 0.8), likes: Math.round(views / 20) });
  }
  await refreshPostSummaries(db(), [p.id]);
  return p.id;
}

describe.skipIf(!hasDb)('media from the Meta sync', () => {
  let a: World;
  let b: World;
  let admin: Viewer;
  const end = rangeToday();
  const start = addDays(end, -59);
  const idx = (day: string) => Math.round((Date.parse(day) - Date.parse(start)) / 86_400_000);
  const d5 = addDays(end, -5);
  let gainsPost: string;
  let lateReadPost: string;
  let unmatchedPost: string;
  let otherBrandPost: string;
  let slugA0: string;

  afterAll(closeDb);

  beforeAll(async () => {
    a = await makeWorld({ names: ['Media Imani', 'Media Sadie'] });
    b = await makeWorld({ names: ['Media Other'] });
    admin = await makeUser('admin');
    const [a0, a1] = a.creators;
    const accA0 = await connect(a0.id);
    await connect(a1.id); // connected, never posted: "didn't post"
    const accB0 = await connect(b.creators[0].id);

    // read on the posting day, the next day, then two days later (a missed day), then today (past the window)
    gainsPost = await post(accA0, a0.id, d5, a.campaignId, [
      [d5, 100],
      [addDays(d5, 1), 250],
      [addDays(d5, 3), 400],
      [addDays(end, 1), 1000],
    ]);
    // first read two days after it went up
    lateReadPost = await post(accA0, a0.id, addDays(end, -20), a.campaignId, [[addDays(end, -18), 300]]);
    // matched to no campaign: a0 works with one brand, so it counts for that brand
    unmatchedPost = await post(accA0, a0.id, addDays(end, -10), null, [[addDays(end, -10), 50]]);
    otherBrandPost = await post(accB0, b.creators[0].id, addDays(end, -2), b.campaignId, [[addDays(end, -2), 70]]);
    // a post older than the window stays out
    await post(accA0, a0.id, addDays(end, -80), a.campaignId, [[addDays(end, -79), 5000]]);
    await sale(a0.links.manychat, d5, 12_34);

    const [row] = await db().select({ slug: s.creators.slug }).from(s.creators).where(eq(s.creators.id, a0.id));
    slugA0 = row.slug;
  });

  it('views per day are the gains between readings; a reading past the window waits', async () => {
    session.viewer = admin;
    const d = await getMediaData();
    const p = d.posts.find((x) => x.id === gainsPost)!;
    expect(p.day).toBe(idx(d5));
    expect(p.views.length).toBe(60 - idx(d5));
    expect(p.views.slice(0, 4)).toEqual([100, 150, 0, 150]);
    expect(p.views.reduce((x, y) => x + y, 0)).toBe(400);
    // rates come from the newest reading in the window
    expect(p.reachRate).toBeCloseTo(0.8, 2);
    expect(p.thumb).toMatch(/^https:\/\//);
    const late = d.posts.find((x) => x.id === lateReadPost)!;
    expect(late.views.slice(0, 3)).toEqual([0, 0, 300]);
  });

  it('posts count for their campaign’s brand, or the creator’s only brand; old posts stay out', async () => {
    session.viewer = admin;
    const d = await getMediaData();
    const byId = new Map(d.posts.map((p) => [p.id, p]));
    expect(byId.get(unmatchedPost)?.brandId).toBe(a.slug);
    expect(byId.get(otherBrandPost)?.brandId).toBe(b.slug);
    expect(d.posts.filter((p) => p.creatorKey === slugA0 + '@' + a.slug)).toHaveLength(3);
    expect(d.brands.map((x) => x.id)).toEqual(expect.arrayContaining([a.slug, b.slug]));
  });

  it('link sales line up with the window’s days', async () => {
    session.viewer = admin;
    const d = await getMediaData(a.brandId);
    const c = d.creators.find((x) => x.id === slugA0)!;
    expect(c.sales[idx(d5)]).toBeCloseTo(12.34, 2);
    expect(c.sales).toHaveLength(60);
  });

  it('a brand user sees only their brand, by id or slug', async () => {
    const user = await makeUser('brand');
    session.viewer = { ...user, brandIds: [a.brandId] };
    const d = await getMediaData(a.slug);
    expect(d.brands.map((x) => x.id)).toEqual([a.slug]);
    expect(d.posts.some((p) => p.id === otherBrandPost)).toBe(false);
    expect(d.creators.map((c) => c.name).sort()).toEqual(['Media Imani', 'Media Sadie']);
    await expect(getMediaData(b.brandId)).rejects.toThrow(/access/);
    await expect(getMediaData()).rejects.toThrow(/access/);
  });

  it('"didn’t post this week" counts connected creators with no post for that brand in 7 days', async () => {
    session.viewer = admin;
    expect(await countDidntPost(a.brandId)).toBe(1);
    expect(await countDidntPost(b.brandId)).toBe(0);
  });

  it('a creator sees their own media only', async () => {
    const user = await makeUser('creator');
    session.viewer = { ...user, creatorId: a.creators[0].id };
    const d = await getCreatorMediaData(slugA0);
    expect(d.posts.map((p) => p.id).sort()).toEqual([gainsPost, lateReadPost, unmatchedPost].sort());
    await expect(getCreatorMediaData(b.creators[0].id)).rejects.toThrow(/access/);
    expect((await getCreatorMediaData('')).posts).toEqual([]);
  });
});
