/* AIC Creator Platform: the Amazon background jobs and their schedule.

   - 'amazon.sync' { brandId, trigger }: sync one brand (sync.ts). A temporary failure (Amazon throttling or a
     server error) is retried by the queue with backoff; the alert goes out only when the last attempt fails.
   - 'amazon.links' { campaignId, creatorId }: make a creator's missing links (links.ts).
   - 'amazon.links-brand' { brandId }: make every waiting link for a brand (after it connects).

   scheduleAmazon(now) runs every few minutes from the scheduler: from 06:00 UTC it queues one sync and one link
   sweep per connected brand per day (the dedupe key holds the date, so repeat calls add nothing).
   queueManualSync() is the "Retry now" path: its dedupe key holds a 10-minute bucket, so repeated clicks queue one
   sync, not a hundred. */
import 'server-only';
import { and, eq, inArray, isNotNull, isNull, sql } from 'drizzle-orm';
import { z } from 'zod';
import type { Tx } from '@/db/client';
import { amazonConnections, brands, jobs } from '@/db/schema';
import { db } from '../db';
import { enqueue, type JobHandler } from '../jobs';
import { ensureBrandLinks, ensureLinks } from './links';
import { syncBrand } from './sync';

export const SYNC_ATTEMPTS = 4;
/** the hour (UTC) the daily sync starts */
export const DAILY_SYNC_HOUR_UTC = 6;
const MANUAL_BUCKET_MS = 10 * 60_000;

const brandPayload = z.object({ brandId: z.uuid(), trigger: z.enum(['daily', 'manual', 'connect']).optional() });
const linkPayload = z.object({ campaignId: z.uuid(), creatorId: z.uuid() });

/** is this the job's last try (the queue gives up after it)? */
async function isLastAttempt(jobId: number): Promise<boolean> {
  const [j] = await db()
    .select({ attempts: jobs.attempts, max: jobs.maxAttempts })
    .from(jobs)
    .where(eq(jobs.id, jobId))
    .limit(1);
  return !j || j.attempts >= j.max;
}

export const AMAZON_JOBS: Record<string, JobHandler> = {
  'amazon.sync': async (payload, { jobId }) => {
    const p = brandPayload.parse(payload);
    const result = await syncBrand(p.brandId, {
      trigger: p.trigger ?? 'daily',
      finalAttempt: await isLastAttempt(jobId),
    });
    // thrown so the queue tries again later; the message is the sync's own safe text
    if (result.retry) throw new Error(result.message);
  },
  'amazon.links': async (payload) => {
    const p = linkPayload.parse(payload);
    const r = await ensureLinks(db(), p.campaignId, p.creatorId);
    if (r.status === 'amazon-error') throw new Error(r.message);
  },
  'amazon.links-brand': async (payload) => {
    const p = brandPayload.parse(payload);
    await ensureBrandLinks(p.brandId);
  },
};

const dayOf = (d: Date) => d.toISOString().slice(0, 10);

/** queue whatever Amazon work is due at `now` (called every few minutes by the scheduler; must be idempotent) */
export async function scheduleAmazon(now: Date): Promise<void> {
  if (now.getUTCHours() < DAILY_SYNC_HOUR_UTC) return;
  const day = dayOf(now);
  const due = await db()
    .select({ brandId: amazonConnections.brandId })
    .from(amazonConnections)
    .innerJoin(brands, eq(brands.id, amazonConnections.brandId))
    .where(
      and(
        inArray(amazonConnections.status, ['connected', 'failed']),
        isNotNull(amazonConnections.profileId),
        isNull(brands.archivedAt),
      ),
    );
  if (!due.length) return;
  // two inserts in all, whatever the number of brands; the dedupe keys make repeat calls do nothing
  const rows = due.flatMap(({ brandId }) => [
    {
      kind: 'amazon.sync',
      payload: { brandId, trigger: 'daily' },
      dedupeKey: `amazon.sync:${brandId}:${day}`,
      maxAttempts: SYNC_ATTEMPTS,
      runAt: now,
    },
    {
      kind: 'amazon.links-brand',
      payload: { brandId },
      dedupeKey: `amazon.links-brand:${brandId}:${day}`,
      maxAttempts: 3,
      runAt: now,
    },
  ]);
  await db().insert(jobs).values(rows).onConflictDoNothing({ target: jobs.dedupeKey });
}

/** queue a sync now ("Retry now", or right after connecting), at most one per brand per 10 minutes */
export async function queueManualSync(
  tx: Tx,
  brandId: string,
  trigger: 'manual' | 'connect',
  now = new Date(),
): Promise<void> {
  const bucket = Math.floor(now.getTime() / MANUAL_BUCKET_MS);
  await enqueue(
    'amazon.sync',
    { brandId, trigger },
    { tx, dedupeKey: `amazon.sync:${brandId}:${trigger}:${bucket}`, maxAttempts: SYNC_ATTEMPTS },
  );
}

/** queue the link sweep for a brand (after it connects or chooses a profile) */
export async function queueBrandLinks(tx: Tx, brandId: string, now = new Date()): Promise<void> {
  const bucket = Math.floor(now.getTime() / MANUAL_BUCKET_MS);
  await enqueue(
    'amazon.links-brand',
    { brandId },
    { tx, dedupeKey: `amazon.links-brand:${brandId}:${bucket}`, maxAttempts: 3 },
  );
}

/** is a sync for this brand queued or running right now? (for the "Retry now" button's state) */
export async function syncPending(brandId: string): Promise<boolean> {
  const rows = await db().execute(
    sql`select 1 from jobs where kind = 'amazon.sync' and status in ('queued', 'running')
        and payload->>'brandId' = ${brandId} limit 1`,
  );
  return (rows as unknown as unknown[]).length > 0;
}
