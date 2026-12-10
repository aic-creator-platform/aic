/* AIC Creator Platform: Instagram and Facebook, read through Meta (slice 9).

   - meta_logins: a creator's sign-in with Instagram (adds that one professional account) or with Facebook (adds the
     Pages they manage and the Instagram accounts linked to them). The user token is sealed (AES-GCM, context
     'meta-login:<id>'); it is cleared when the login is disconnected or Meta tells us the person removed the app.
   - social_accounts: the Instagram accounts and Facebook Pages read through a login, with their followers. A Page's
     own token is sealed too ('meta-page:<id>').
   - social_posts: the videos and posts on those accounts, matched to the campaign the creator was on when posting.
   - social_post_days: a post's lifetime totals as read on each day (views, reach, likes...). A day's gain is the
     difference from the day before, so a missed day only moves views later, it never loses them.
   - meta_deletions: Meta's data deletion and deauthorize requests, with the code Meta shows the person.
   Only reads: AIC never posts, replies or changes anything on a creator's accounts. */
import { sql } from 'drizzle-orm';
import {
  bigint,
  boolean,
  date,
  index,
  integer,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  unique,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core';
import { users } from './auth';
import { campaigns, creators, socialPlatformEnum } from './core';

const ts = (name: string) => timestamp(name, { withTimezone: true, mode: 'date' });
const created = () => ts('created_at').notNull().defaultNow();
const updated = () => ts('updated_at').notNull().defaultNow();

export const metaLoginKindEnum = pgEnum('meta_login_kind', ['instagram', 'facebook']);
export const metaLoginStatusEnum = pgEnum('meta_login_status', ['connected', 'expired', 'revoked']);

export const metaLogins = pgTable(
  'meta_logins',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    creatorId: uuid('creator_id')
      .notNull()
      .references(() => creators.id, { onDelete: 'cascade' }),
    kind: metaLoginKindEnum('kind').notNull(),
    /** Instagram's user id (Instagram login) or the app-scoped Facebook user id (Facebook login) */
    metaUserId: text('meta_user_id').notNull(),
    /** "@imanimakes" or "Imani Brooks" */
    name: text('name').notNull(),
    status: metaLoginStatusEnum('status').notNull(),
    tokenEnc: text('token_enc'),
    tokenExpiresAt: ts('token_expires_at'),
    scopes: text('scopes').array().notNull().default([]),
    connectedBy: uuid('connected_by').references(() => users.id, { onDelete: 'set null' }),
    connectedAt: ts('connected_at').notNull().defaultNow(),
    /** the last time a sync read through this login */
    lastReadAt: ts('last_read_at'),
    /** when it stopped working (token expired or refused) */
    expiredAt: ts('expired_at'),
    lastError: text('last_error'),
    createdAt: created(),
    updatedAt: updated(),
  },
  (t) => [
    unique('meta_logins_creator_kind_user_uq').on(t.creatorId, t.kind, t.metaUserId),
    index('meta_logins_meta_user_idx').on(t.metaUserId),
  ],
);

export const socialAccounts = pgTable(
  'social_accounts',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    loginId: uuid('login_id')
      .notNull()
      .references(() => metaLogins.id, { onDelete: 'cascade' }),
    creatorId: uuid('creator_id')
      .notNull()
      .references(() => creators.id, { onDelete: 'cascade' }),
    platform: socialPlatformEnum('platform').notNull(),
    /** the Instagram account's id or the Facebook Page's id */
    externalId: text('external_id').notNull(),
    /** "@imanimakes" or the Page's name */
    name: text('name').notNull(),
    followers: integer('followers').notNull().default(0),
    /** a Facebook Page's own token (sealed); null for Instagram accounts */
    pageTokenEnc: text('page_token_enc'),
    /** false when the login no longer lists it (the Page was removed from the login on Facebook's side) */
    active: boolean('active').notNull().default(true),
    createdAt: created(),
    updatedAt: updated(),
  },
  (t) => [
    unique('social_accounts_login_platform_external_uq').on(t.loginId, t.platform, t.externalId),
    index('social_accounts_creator_idx').on(t.creatorId),
    // one creator reads an account at a time: two connecting it at once can't both win
    uniqueIndex('social_accounts_active_owner_uq')
      .on(t.platform, t.externalId)
      .where(sql`active`),
  ],
);

export const socialPosts = pgTable(
  'social_posts',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    accountId: uuid('account_id')
      .notNull()
      .references(() => socialAccounts.id, { onDelete: 'cascade' }),
    creatorId: uuid('creator_id')
      .notNull()
      .references(() => creators.id, { onDelete: 'cascade' }),
    platform: socialPlatformEnum('platform').notNull(),
    externalId: text('external_id').notNull(),
    /** Meta's media type: VIDEO, REELS, IMAGE, CAROUSEL_ALBUM */
    mediaType: text('media_type').notNull(),
    caption: text('caption').notNull().default(''),
    permalink: text('permalink'),
    /** Meta's thumbnail address (it expires after a while; refreshed on each sync) */
    thumbnailUrl: text('thumbnail_url'),
    postedAt: ts('posted_at').notNull(),
    /** a video's length in seconds, when Meta gives it */
    lengthSec: integer('length_sec'),
    /** the campaign the creator was on when posting (the brand's name or campaign in the caption decides a tie) */
    campaignId: uuid('campaign_id').references(() => campaigns.id, { onDelete: 'set null' }),
    /* A summary of the post's daily readings, kept by refreshPostSummaries (lib/server/meta/summary.ts) whenever
       readings are written, so the Media screens read one row per post instead of one per post per day. */
    /** the first day with a reading */
    daysFrom: date('days_from', { mode: 'string' }),
    /** lifetime views as read on each day from days_from (a day with no reading repeats the day before) */
    dailyViews: bigint('daily_views', { mode: 'number' }).array().notNull().default([]),
    /** the latest reading's totals */
    views: bigint('views', { mode: 'number' }).notNull().default(0),
    reach: bigint('reach', { mode: 'number' }).notNull().default(0),
    likes: integer('likes').notNull().default(0),
    comments: integer('comments').notNull().default(0),
    shares: integer('shares').notNull().default(0),
    saves: integer('saves').notNull().default(0),
    avgWatchMs: integer('avg_watch_ms'),
    createdAt: created(),
    updatedAt: updated(),
  },
  (t) => [
    unique('social_posts_account_external_uq').on(t.accountId, t.externalId),
    index('social_posts_creator_posted_idx').on(t.creatorId, t.postedAt),
    index('social_posts_campaign_posted_idx').on(t.campaignId, t.postedAt),
  ],
);

export const socialPostDays = pgTable(
  'social_post_days',
  {
    postId: uuid('post_id')
      .notNull()
      .references(() => socialPosts.id, { onDelete: 'cascade' }),
    day: date('day', { mode: 'string' }).notNull(),
    /** lifetime totals as read that day */
    views: bigint('views', { mode: 'number' }).notNull().default(0),
    reach: bigint('reach', { mode: 'number' }).notNull().default(0),
    likes: integer('likes').notNull().default(0),
    comments: integer('comments').notNull().default(0),
    shares: integer('shares').notNull().default(0),
    saves: integer('saves').notNull().default(0),
    /** average watch time in milliseconds, for videos */
    avgWatchMs: integer('avg_watch_ms'),
  },
  (t) => [primaryKey({ columns: [t.postId, t.day] })],
);

export const metaDeletionSourceEnum = pgEnum('meta_deletion_source', ['data-deletion', 'deauthorize']);

export const metaDeletions = pgTable(
  'meta_deletions',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    /** shown to the person by Meta; our status page looks it up */
    confirmationCode: text('confirmation_code').notNull().unique(),
    metaUserId: text('meta_user_id').notNull(),
    source: metaDeletionSourceEnum('source').notNull(),
    /** logins whose data was removed */
    logins: integer('logins').notNull().default(0),
    requestedAt: ts('requested_at').notNull().defaultNow(),
    doneAt: ts('done_at'),
  },
  (t) => [index('meta_deletions_user_idx').on(t.metaUserId)],
);
