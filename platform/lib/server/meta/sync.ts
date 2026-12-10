/* AIC Creator Platform: reading a creator's Instagram and Facebook figures through one login (the daily 'meta.sync'
   job, and right after connecting).

   For each account the login reaches: the follower count, then the media posted in the last 60 days, then each
   post's lifetime totals (views, reach, likes, comments, shares, saves, average watch time), saved as today's row in
   social_post_days. A post is matched to the campaign the creator was on when posting: one live enrolment wins; with
   several, the one whose brand or campaign name the caption mentions; otherwise it is left unmatched. A creator
   removed from a campaign later still had it live on the days they were on it, so those posts keep it.

   Instagram login tokens last 60 days and are refreshed once they're over 15 days old. When Meta refuses a token
   (the person changed their password, removed AIC, or the login simply lapsed) the login is marked expired, its
   token deleted, and the creator sees "Reconnect" on Accounts. Throttling is retried by the queue; anything else on
   one account is logged by code and the rest carry on. */
import 'server-only';
import { and, eq, inArray, sql } from 'drizzle-orm';
import {
  brands,
  campaignCreators,
  campaigns,
  creators,
  metaLogins,
  socialAccounts,
  socialPostDays,
  socialPosts,
} from '@/db/schema';
import { audit } from '../audit';
import { decryptSecret, encryptSecret } from '../crypto';
import { db } from '../db';
import { MetaError, type MediaCall, type MetaClient, type MetaInsights, type MetaMedia } from './client';
import { loginContext, pageContext } from './connect';
import { metaClient, metaMode } from './provider';
import { refreshPostSummaries } from './summary';

export const WINDOW_DAYS = 60;
const REFRESH_AFTER_MS = 15 * 86_400_000;

export interface SyncResult {
  ok: boolean;
  /** throttled or Meta unreachable: the queue should try again later */
  retry: boolean;
  posts: number;
  message: string;
}

interface Enrolment {
  campaignId: string;
  campaign: string;
  brand: string;
  startsOn: string;
  endsOn: string | null;
}

const squash = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');

/* What Meta hands back is stored only when it points where it should: a permalink on Instagram or Facebook, a
   thumbnail on Meta's image servers. In mock mode a thumbnail is a key in the site's own image manifest. */
const PERMALINK_HOSTS = [/^(www\.)?instagram\.com$/, /^(www\.|m\.|web\.)?facebook\.com$/];
const THUMB_HOSTS = [/\.cdninstagram\.com$/, /\.fbcdn\.net$/];

export function safeUrl(raw: string | null, hosts: RegExp[]): string | null {
  if (!raw) return null;
  try {
    const u = new URL(raw);
    return u.protocol === 'https:' && hosts.some((h) => h.test(u.hostname)) ? u.toString() : null;
  } catch {
    return null;
  }
}

function thumbnailOf(raw: string | null): string | null {
  if (raw && !raw.includes(':') && metaMode() === 'mock') return raw;
  return safeUrl(raw, THUMB_HOSTS);
}

/** the campaign a post belongs to: the creator's enrolment live on the posting day (the caption decides a tie) */
export function matchCampaign(postedAt: string, caption: string, enrolments: Enrolment[]): string | null {
  const day = postedAt.slice(0, 10);
  const live = enrolments.filter((e) => e.startsOn <= day && (!e.endsOn || e.endsOn >= day));
  if (live.length === 1) return live[0].campaignId;
  if (!live.length) return null;
  const text = squash(caption);
  const named = live.filter((e) => text.includes(squash(e.campaign)) || text.includes(squash(e.brand)));
  return named.length === 1 ? named[0].campaignId : null;
}

/** the creator's campaigns, live or ended (a removed creator still had the campaign on the days they were on it) */
async function enrolmentsOf(creatorId: string): Promise<Enrolment[]> {
  const rows = await db()
    .select({
      campaignId: campaigns.id,
      campaign: campaigns.name,
      brand: brands.name,
      startsOn: campaigns.startsOn,
      endsOn: campaigns.endsOn,
    })
    .from(campaignCreators)
    .innerJoin(campaigns, eq(campaigns.id, campaignCreators.campaignId))
    .innerJoin(brands, eq(brands.id, campaigns.brandId))
    .where(and(eq(campaignCreators.creatorId, creatorId), inArray(campaignCreators.status, ['active', 'removed'])));
  return rows.map((e) => ({ ...e, startsOn: String(e.startsOn), endsOn: e.endsOn ? String(e.endsOn) : null }));
}

async function markExpired(loginId: string, err: MetaError, now: Date) {
  await db().transaction(async (tx) => {
    const [l] = await tx
      .select({ status: metaLogins.status })
      .from(metaLogins)
      .where(eq(metaLogins.id, loginId))
      .for('update');
    if (!l || l.status !== 'connected') return;
    await tx
      .update(metaLogins)
      .set({ status: 'expired', tokenEnc: null, expiredAt: now, lastError: err.logLine(), updatedAt: now })
      .where(eq(metaLogins.id, loginId));
    await tx
      .update(socialAccounts)
      .set({ pageTokenEnc: null, updatedAt: now })
      .where(eq(socialAccounts.loginId, loginId));
    await audit(tx, null, {
      action: 'meta.expired',
      entityType: 'meta_login',
      entityId: loginId,
      before: { status: 'connected' },
      after: { status: 'expired' },
    });
  });
}

/** Sync one login. Never throws for Meta's answers: the result says whether to try again. */
export async function syncLogin(loginId: string, opts: { client?: MetaClient; now?: Date } = {}): Promise<SyncResult> {
  const now = opts.now ?? new Date();
  const [l] = await db()
    .select({
      id: metaLogins.id,
      kind: metaLogins.kind,
      status: metaLogins.status,
      tokenEnc: metaLogins.tokenEnc,
      tokenExpiresAt: metaLogins.tokenExpiresAt,
      updatedAt: metaLogins.updatedAt,
      creatorId: creators.id,
      slug: creators.slug,
      name: creators.name,
      handle: creators.handle,
    })
    .from(metaLogins)
    .innerJoin(creators, eq(creators.id, metaLogins.creatorId))
    .where(eq(metaLogins.id, loginId))
    .limit(1);
  if (!l || l.status !== 'connected' || !l.tokenEnc)
    return { ok: true, retry: false, posts: 0, message: 'not connected' };
  const enrolments = await enrolmentsOf(l.creatorId);
  const client =
    opts.client ?? metaClient({ ...l, campaigns: enrolments.map((e) => ({ name: e.campaign, brand: e.brand })) });
  if (!client) return { ok: true, retry: false, posts: 0, message: 'Meta is off' };

  let token = await decryptSecret(l.tokenEnc, loginContext(l.id));
  try {
    // an Instagram login's own token is what reads; a Facebook login reads through its Pages' tokens, which outlive
    // the 60-day user token, so only Meta refusing them (a real 190) ends a Facebook login
    if (l.kind === 'instagram' && l.tokenExpiresAt && l.tokenExpiresAt <= now) throw new MetaError('auth', 401, 190);
    // an Instagram login's token is renewed well before its 60 days run out (Meta allows it once a day old)
    if (l.kind === 'instagram' && now.getTime() - l.updatedAt.getTime() > REFRESH_AFTER_MS) {
      const fresh = await client.refreshInstagramToken(token);
      token = fresh.token;
      // only onto a login still connected: a disconnect landing meanwhile must not get a live token back
      const saved = await db()
        .update(metaLogins)
        .set({
          tokenEnc: await encryptSecret(token, loginContext(l.id)),
          tokenExpiresAt: fresh.expiresAt,
          updatedAt: now,
        })
        .where(and(eq(metaLogins.id, l.id), eq(metaLogins.status, 'connected')))
        .returning({ id: metaLogins.id });
      if (!saved.length) return { ok: true, retry: false, posts: 0, message: 'not connected' };
    }
  } catch (err) {
    if (err instanceof MetaError && err.kind === 'auth') {
      await markExpired(l.id, err, now);
      return { ok: false, retry: false, posts: 0, message: 'login expired' };
    }
    if (err instanceof MetaError) return { ok: false, retry: true, posts: 0, message: 'Meta: ' + err.logLine() };
    throw err;
  }

  const accounts = await db()
    .select({
      id: socialAccounts.id,
      platform: socialAccounts.platform,
      externalId: socialAccounts.externalId,
      pageTokenEnc: socialAccounts.pageTokenEnc,
    })
    .from(socialAccounts)
    .where(and(eq(socialAccounts.loginId, l.id), eq(socialAccounts.active, true)));

  const since = new Date(now.getTime() - WINDOW_DAYS * 86_400_000);
  const day = now.toISOString().slice(0, 10);
  let posts = 0;
  let problem: MetaError | null = null;

  for (const a of accounts) {
    const via = l.kind === 'instagram' ? 'instagram' : 'facebook';
    const callToken =
      l.kind === 'facebook' && a.pageTokenEnc ? await decryptSecret(a.pageTokenEnc, pageContext(a.id)) : token;
    const call: MediaCall = { via, token: callToken, id: a.externalId };
    const kind = a.platform === 'instagram' ? 'instagram' : 'page';
    try {
      const followers = await client.followers(call, kind);
      const media: MetaMedia[] = await client.media(call, kind, since);
      const rows: { m: MetaMedia; ins: MetaInsights }[] = [];
      for (const m of media) rows.push({ m, ins: await client.insights(call, kind, m) });
      await db().transaction(async (tx) => {
        const written: string[] = [];
        await tx.update(socialAccounts).set({ followers, updatedAt: now }).where(eq(socialAccounts.id, a.id));
        for (const { m, ins } of rows) {
          const values = {
            mediaType: m.mediaType,
            caption: m.caption,
            permalink: safeUrl(m.permalink, PERMALINK_HOSTS),
            thumbnailUrl: thumbnailOf(m.thumbnailUrl),
            postedAt: new Date(m.postedAt),
            lengthSec: m.lengthSec,
            updatedAt: now,
          };
          const [p] = await tx
            .insert(socialPosts)
            .values({
              accountId: a.id,
              creatorId: l.creatorId,
              platform: a.platform,
              externalId: m.externalId,
              campaignId: matchCampaign(m.postedAt, m.caption, enrolments),
              ...values,
            })
            .onConflictDoUpdate({ target: [socialPosts.accountId, socialPosts.externalId], set: values })
            .returning({ id: socialPosts.id });
          const totals = {
            views: ins.views,
            reach: ins.reach,
            likes: ins.likes,
            comments: ins.comments,
            shares: ins.shares,
            saves: ins.saves,
            avgWatchMs: ins.avgWatchMs,
          };
          await tx
            .insert(socialPostDays)
            .values({ postId: p.id, day, ...totals })
            .onConflictDoUpdate({ target: [socialPostDays.postId, socialPostDays.day], set: totals });
          written.push(p.id);
        }
        await refreshPostSummaries(tx, written);
      });
      posts += rows.length;
    } catch (err) {
      if (!(err instanceof MetaError)) throw err;
      if (err.kind === 'auth') {
        await markExpired(l.id, err, now);
        return { ok: false, retry: false, posts, message: 'login expired' };
      }
      // one account's trouble doesn't stop the others; throttling is retried as a whole later
      console.warn(`[meta] reading account ${a.id} failed: ${err.logLine()}`);
      problem ??= err;
    }
  }

  await db()
    .update(metaLogins)
    .set({ lastReadAt: now, lastError: problem ? problem.logLine() : null, updatedAt: sql`updated_at` })
    .where(eq(metaLogins.id, l.id));
  if (problem?.kind === 'rate') return { ok: false, retry: true, posts, message: 'Meta: ' + problem.logLine() };
  return { ok: !problem, retry: false, posts, message: problem ? 'Meta: ' + problem.logLine() : 'ok' };
}
