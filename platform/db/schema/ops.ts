/* AIC Creator Platform: API keys, the audit log, notifications, settings, sync runs, background jobs and request
   limits. */
import { sql } from 'drizzle-orm';
import { bigserial, index, integer, jsonb, pgEnum, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';
import { roleEnum, users } from './auth';
import { brands } from './core';

const ts = (name: string) => timestamp(name, { withTimezone: true, mode: 'date' });

/** A brand's API key. Only the SHA-256 hash is stored; the key is shown once, when it's created (Varun, 7 Dec). */
export const apiKeys = pgTable(
  'api_keys',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    brandId: uuid('brand_id')
      .notNull()
      .references(() => brands.id, { onDelete: 'cascade' }),
    name: text('name').notNull(),
    /** the first characters, so a row can be told apart: "aic_live_3kF9" */
    prefix: text('prefix').notNull(),
    keyHash: text('key_hash').notNull().unique(),
    createdBy: uuid('created_by').references(() => users.id, { onDelete: 'set null' }),
    createdAt: ts('created_at').notNull().defaultNow(),
    lastUsedAt: ts('last_used_at'),
    revokedAt: ts('revoked_at'),
  },
  (t) => [index('api_keys_brand_idx').on(t.brandId)],
);

/** Who changed what (R24). Written in the same transaction as the change it records, and append-only (a trigger
    refuses updates, deletes and truncation). Users and brands are never hard-deleted (they're deactivated or
    archived, and a person's details are scrubbed in place if they must be erased), so the references hold. */
export const auditLog = pgTable(
  'audit_log',
  {
    id: bigserial('id', { mode: 'number' }).primaryKey(),
    at: ts('at').notNull().defaultNow(),
    actorUserId: uuid('actor_user_id').references(() => users.id, { onDelete: 'restrict' }),
    actorRole: roleEnum('actor_role'),
    /** "statement.lock", "api_key.create", "user.sign_in"... */
    action: text('action').notNull(),
    entityType: text('entity_type').notNull(),
    entityId: text('entity_id'),
    brandId: uuid('brand_id').references(() => brands.id, { onDelete: 'restrict' }),
    before: jsonb('before'),
    after: jsonb('after'),
    ip: text('ip'),
  },
  (t) => [
    index('audit_log_at_idx').on(t.at),
    index('audit_log_brand_idx').on(t.brandId, t.at),
    index('audit_log_entity_idx').on(t.entityType, t.entityId),
  ],
);

export const notifications = pgTable(
  'notifications',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    title: text('title').notNull(),
    body: text('body').notNull(),
    href: text('href').notNull(),
    createdAt: ts('created_at').notNull().defaultNow(),
    readAt: ts('read_at'),
  },
  (t) => [index('notifications_user_idx').on(t.userId, t.createdAt)],
);

/** Platform settings by key (white-label, Discord, subscription hooks, sync alerts). Values are checked by a schema
    per key in lib/server/settings.ts; secrets (webhook URLs, signing secrets) go in valueEnc, encrypted. */
export const platformSettings = pgTable('platform_settings', {
  key: text('key').primaryKey(),
  value: jsonb('value')
    .notNull()
    .default(sql`'{}'::jsonb`),
  valueEnc: text('value_enc'),
  updatedBy: uuid('updated_by').references(() => users.id, { onDelete: 'set null' }),
  updatedAt: ts('updated_at').notNull().defaultNow(),
});

export const syncStatusEnum = pgEnum('sync_status', ['running', 'ok', 'failed']);

export const syncRuns = pgTable(
  'sync_runs',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    brandId: uuid('brand_id')
      .notNull()
      .references(() => brands.id, { onDelete: 'cascade' }),
    /** "amazon-daily", "amazon-backfill", "csv-import" */
    kind: text('kind').notNull(),
    status: syncStatusEnum('status').notNull(),
    trigger: text('trigger').notNull(),
    rowsIn: integer('rows_in').notNull().default(0),
    error: text('error'),
    startedAt: ts('started_at').notNull().defaultNow(),
    finishedAt: ts('finished_at'),
  },
  (t) => [index('sync_runs_brand_idx').on(t.brandId, t.startedAt)],
);

export const jobStatusEnum = pgEnum('job_status', ['queued', 'running', 'done', 'failed']);

/** Background work: the daily sync per brand, emails, Discord messages, statement runs. A cron call claims due
    jobs with FOR UPDATE SKIP LOCKED, so two runners never take the same job; failures retry with backoff. */
export const jobs = pgTable(
  'jobs',
  {
    id: bigserial('id', { mode: 'number' }).primaryKey(),
    kind: text('kind').notNull(),
    payload: jsonb('payload')
      .notNull()
      .default(sql`'{}'::jsonb`),
    /** set for work that must only happen once ("discord:application:<id>") */
    dedupeKey: text('dedupe_key').unique(),
    status: jobStatusEnum('status').notNull().default('queued'),
    runAt: ts('run_at').notNull().defaultNow(),
    attempts: integer('attempts').notNull().default(0),
    maxAttempts: integer('max_attempts').notNull().default(5),
    lockedAt: ts('locked_at'),
    lastError: text('last_error'),
    createdAt: ts('created_at').notNull().defaultNow(),
    finishedAt: ts('finished_at'),
  },
  (t) => [index('jobs_due_idx').on(t.status, t.runAt)],
);

/** Fixed-window counters for the public forms and the brand API (sign-in has Better Auth's own). */
export const requestLimits = pgTable('request_limits', {
  key: text('key').primaryKey(),
  count: integer('count').notNull(),
  windowStart: ts('window_start').notNull(),
});
