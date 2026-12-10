/* AIC Creator Platform: development and demo data for Instagram and Facebook, as the daily Meta sync would have
   stored it over the last 60 days. `npm run db:meta` (also part of `npm run db:seed`).

   Every active creator on a campaign gets the Instagram login they'd connect, with their account and its videos;
   about a third also get a Facebook login with their Page (always Imani, as the screens were designed). Each video
   carries its lifetime totals as read on every day since it went up, and is matched to the campaign it talks about.
   Two logins are expired, so the Accounts screens show that state: Imani's Facebook login, and one creator's
   Instagram login. The figures come from lib/server/meta/fixtures.ts, the same source the mock Meta client answers
   from, so a sync in mock mode continues these numbers instead of replacing them.

   Tokens are stand-ins (mock-instagram-<slug>...), sealed the way lib/server/crypto.ts seals real ones, so the mock
   sync can read through these logins. Safe to run again: it replaces the seeded creators' Meta data.
   Refuses anything but a local database, or a hosted demo with SEED_TARGET=hosted-demo (Meta in mock mode there). */
import { createHash, randomUUID, webcrypto } from 'node:crypto';
import { inArray, sql } from 'drizzle-orm';
import { mockAccountsFor, mockPosts, type MockPost } from '../../lib/server/meta/fixtures';
import { refreshPostSummaries } from '../../lib/server/meta/summary';
import { createDb } from '../client';
import * as s from '../schema';

const URL_ = process.env.DATABASE_URL ?? '';
const host = URL_ ? new URL(URL_).hostname : '';
if (!URL_ || (host !== '127.0.0.1' && host !== 'localhost' && process.env.SEED_TARGET !== 'hosted-demo')) {
  console.error('Only for a local database, or a hosted demo with SEED_TARGET=hosted-demo.');
  process.exit(1);
}
// never over real Meta data: the seed replaces every enrolled creator's logins
if (process.env.META_MODE === 'live') {
  console.error('META_MODE is live here: the mock Meta seed would replace real connections. Refusing.');
  process.exit(1);
}
const raw = Buffer.from(process.env.ENCRYPTION_KEY ?? '', 'base64');
if (raw.length !== 32) {
  console.error('ENCRYPTION_KEY is not set.');
  process.exit(1);
}

/* the same sealed form as encryptSecret: "v1.<keyId>.<iv>.<ciphertext>", the context bound in as additional data */
const keyId = createHash('sha256').update(raw).digest('hex').slice(0, 8);
const keyP = webcrypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt']);
async function seal(plain: string, context: string): Promise<string> {
  const iv = webcrypto.getRandomValues(new Uint8Array(12));
  const data = await webcrypto.subtle.encrypt(
    { name: 'AES-GCM', iv, additionalData: new TextEncoder().encode(context) },
    await keyP,
    new TextEncoder().encode(plain),
  );
  return [
    'v1',
    keyId,
    Buffer.from(iv).toString('base64url'),
    Buffer.from(new Uint8Array(data)).toString('base64url'),
  ].join('.');
}

const DAY = 86_400_000;
const isoDay = (d: Date) => d.toISOString().slice(0, 10);
const addDays = (iso: string, n: number) => isoDay(new Date(Date.parse(iso + 'T00:00:00Z') + n * DAY));

/** insert in chunks, under Postgres' limit on parameters per statement */
async function insertAll<T extends Record<string, unknown>>(
  db: ReturnType<typeof createDb>['db'],
  table: Parameters<ReturnType<typeof createDb>['db']['insert']>[0],
  rows: T[],
  size: number,
) {
  for (let i = 0; i < rows.length; i += size) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- one helper for several tables
    await db.insert(table).values(rows.slice(i, i + size) as any);
  }
}

type Enrolment = { campaign_id: string; campaign: string; brand: string; starts_on: string; ends_on: string | null };

async function main() {
  const { db, client } = createDb(URL_, { max: 4 });
  try {
    const today = isoDay(new Date());
    const creators = (await db.execute(sql`
      select cr.id, cr.slug, cr.name, cr.handle from creators cr
      where cr.status = 'active'
        and exists (select 1 from campaign_creators cc where cc.creator_id = cr.id and cc.status = 'active')
      order by cr.name`)) as unknown as { id: string; slug: string; name: string; handle: string | null }[];
    if (!creators.length) {
      console.log('No active creators on campaigns yet: run the main seed first.');
      return;
    }
    const enrolRows = (await db.execute(sql`
      select cc.creator_id, ca.id as campaign_id, ca.name as campaign, b.name as brand, ca.starts_on::text,
        ca.ends_on::text
      from campaign_creators cc join campaigns ca on ca.id = cc.campaign_id join brands b on b.id = ca.brand_id
      where cc.status = 'active' and ca.status = 'active'
      order by ca.starts_on`)) as unknown as (Enrolment & { creator_id: string })[];
    const enrolments = new Map<string, Enrolment[]>();
    for (const e of enrolRows) {
      if (!enrolments.has(e.creator_id)) enrolments.set(e.creator_id, []);
      enrolments.get(e.creator_id)!.push(e);
    }

    // the creators whose login has lapsed: Imani's Facebook (as designed) and one other creator's Instagram
    const lapsedIg = creators.filter((c) => c.slug !== 'imani-brooks')[Math.min(7, creators.length - 1)]?.id;
    const fbLapse = addDays(today, -11);
    const igLapse = addDays(today, -6);

    // their earlier Meta data goes (accounts, posts and readings follow the login)
    await db.delete(s.metaLogins).where(
      inArray(
        s.metaLogins.creatorId,
        creators.map((c) => c.id),
      ),
    );

    const logins: (typeof s.metaLogins.$inferInsert)[] = [];
    const accounts: (typeof s.socialAccounts.$inferInsert)[] = [];
    const posts: (typeof s.socialPosts.$inferInsert)[] = [];
    const days: (typeof s.socialPostDays.$inferInsert)[] = [];
    const connectedAt = new Date(Date.parse(addDays(today, -75) + 'T15:00:00Z'));
    const readNow = new Date(Date.now() - 40 * 60_000);

    /** one account's videos, matched to campaigns, cut at the day its login lapsed */
    const addPosts = (
      c: { id: string },
      accountId: string,
      platform: 'instagram' | 'facebook',
      list: MockPost[],
      lapse: string | null,
    ) => {
      const mine = enrolments.get(c.id) ?? [];
      for (const p of list) {
        const postDay = p.postedAt.slice(0, 10);
        if (lapse && postDay > lapse) continue;
        // the campaign the caption talks about, if it was live that day; else the one live enrolment, if only one
        const live = mine.filter((e) => e.starts_on <= postDay && (!e.ends_on || e.ends_on >= postDay));
        const named = live.find((e) => e.campaign === p.campaign);
        const campaignId = named?.campaign_id ?? (live.length === 1 ? live[0].campaign_id : null);
        const postId = randomUUID();
        posts.push({
          id: postId,
          accountId,
          creatorId: c.id,
          platform,
          externalId: p.externalId,
          mediaType: p.mediaType,
          caption: p.caption,
          permalink: p.permalink,
          thumbnailUrl: p.thumbnail,
          postedAt: new Date(p.postedAt),
          lengthSec: p.lengthSec,
          campaignId,
        });
        for (const d of p.daily) {
          if (lapse && d.day > lapse) break;
          days.push({
            postId,
            day: d.day,
            views: d.views,
            reach: d.reach,
            likes: d.likes,
            comments: d.comments,
            shares: d.shares,
            saves: d.saves,
            avgWatchMs: d.avgWatchMs,
          });
        }
      }
    };

    for (const c of creators) {
      const acc = mockAccountsFor(c);
      const campaigns = (enrolments.get(c.id) ?? []).map((e) => ({ name: e.campaign, brand: e.brand }));

      /* Instagram: the account signed in with */
      const igLogin = randomUUID();
      const igLapsed = c.id === lapsedIg ? igLapse : null;
      logins.push({
        id: igLogin,
        creatorId: c.id,
        kind: 'instagram',
        metaUserId: acc.instagram.externalId,
        name: '@' + acc.instagram.username,
        status: igLapsed ? 'expired' : 'connected',
        tokenEnc: await seal('mock-instagram-' + c.slug, 'meta-login:' + igLogin),
        tokenExpiresAt: new Date(Date.parse(today + 'T00:00:00Z') + (igLapsed ? -6 : 45) * DAY),
        scopes: ['instagram_business_basic', 'instagram_business_manage_insights'],
        connectedAt,
        lastReadAt: igLapsed ? new Date(Date.parse(igLapsed + 'T06:10:00Z')) : readNow,
        expiredAt: igLapsed ? new Date(Date.parse(igLapsed + 'T06:10:00Z')) : null,
      });
      const igAccount = randomUUID();
      accounts.push({
        id: igAccount,
        loginId: igLogin,
        creatorId: c.id,
        platform: 'instagram',
        externalId: acc.instagram.externalId,
        name: '@' + acc.instagram.username,
        followers: acc.instagram.followers,
      });
      addPosts(
        c,
        igAccount,
        'instagram',
        mockPosts({
          platform: 'instagram',
          externalId: acc.instagram.externalId,
          handle: acc.instagram.username,
          today,
          days: 61,
          campaigns,
        }),
        igLapsed,
      );

      /* Facebook: the Page they manage */
      if (acc.facebookPage) {
        const fbLogin = randomUUID();
        const fbLapsed = c.slug === 'imani-brooks' ? fbLapse : null;
        logins.push({
          id: fbLogin,
          creatorId: c.id,
          kind: 'facebook',
          metaUserId: 'fb' + acc.instagram.externalId,
          name: c.name,
          status: fbLapsed ? 'expired' : 'connected',
          tokenEnc: await seal('mock-facebook-' + c.slug, 'meta-login:' + fbLogin),
          tokenExpiresAt: new Date(Date.parse(today + 'T00:00:00Z') + (fbLapsed ? -11 : 45) * DAY),
          scopes: ['pages_show_list', 'pages_read_engagement', 'instagram_basic', 'instagram_manage_insights'],
          connectedAt,
          lastReadAt: fbLapsed ? new Date(Date.parse(fbLapsed + 'T06:10:00Z')) : readNow,
          expiredAt: fbLapsed ? new Date(Date.parse(fbLapsed + 'T06:10:00Z')) : null,
        });
        const page = randomUUID();
        accounts.push({
          id: page,
          loginId: fbLogin,
          creatorId: c.id,
          platform: 'facebook',
          externalId: acc.facebookPage.externalId,
          name: acc.facebookPage.name,
          followers: acc.facebookPage.followers,
          pageTokenEnc: await seal('mock-page-' + c.slug, 'meta-page:' + page),
        });
        addPosts(
          c,
          page,
          'facebook',
          mockPosts({
            platform: 'facebook',
            externalId: acc.facebookPage.externalId,
            handle: acc.facebookPage.name,
            today,
            days: 61,
            campaigns,
          }),
          fbLapsed,
        );
      }
    }

    await insertAll(db, s.metaLogins, logins, 1000);
    await insertAll(db, s.socialAccounts, accounts, 1000);
    // the history Creator > Accounts > Activity shows: each login's connect, and the expiry where one lapsed (the
    // same audit rows a real connect and sync write; older rows from an earlier seed point at deleted logins and
    // don't show)
    const history: (typeof s.auditLog.$inferInsert)[] = [];
    for (const l of logins) {
      const pages = accounts.filter((a) => a.loginId === l.id && a.platform === 'facebook').length;
      history.push({
        at: l.connectedAt as Date,
        action: 'meta.connect',
        entityType: 'meta_login',
        entityId: l.id as string,
        after: { kind: l.kind, status: 'connected', instagram: l.kind === 'instagram' ? 1 : 0, pages },
      });
      if (l.expiredAt)
        history.push({
          at: l.expiredAt,
          action: 'meta.expired',
          entityType: 'meta_login',
          entityId: l.id as string,
          before: { status: 'connected' },
          after: { status: 'expired' },
        });
    }
    await insertAll(db, s.auditLog, history, 1000);
    await insertAll(db, s.socialPosts, posts, 2000);
    await insertAll(db, s.socialPostDays, days, 5000);
    // each post's summary of its readings, as the sync keeps it
    await refreshPostSummaries(
      db,
      posts.map((p) => p.id as string),
    );
    console.log(
      `Seeded Meta: ${logins.length} logins (${logins.filter((l) => l.status === 'expired').length} expired), ` +
        `${accounts.length} accounts, ${posts.length} posts, ${days.length} daily readings.`,
    );
  } finally {
    await client.end();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
