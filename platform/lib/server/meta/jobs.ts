/* AIC Creator Platform: the Meta background jobs and their schedule.

   - 'meta.sync' { loginId, trigger }: read one login's accounts (sync.ts). Throttling is retried by the queue.

   scheduleMeta(now) runs every few minutes from the scheduler: from 07:00 UTC (after the Amazon sync) it queues one
   sync per connected login per day; the dedupe key holds the date, so repeat calls add nothing. queueSync() is the
   path right after connecting. */
import 'server-only';
import { sql } from 'drizzle-orm';
import { z } from 'zod';
import type { Tx } from '@/db/client';
import { db } from '../db';
import { enqueue, type JobHandler } from '../jobs';
import { metaMode } from './provider';
import { syncLogin } from './sync';

export const DAILY_META_HOUR_UTC = 7;
const payload = z.object({ loginId: z.uuid(), trigger: z.enum(['daily', 'connect']).optional() });

export const META_JOBS: Record<string, JobHandler> = {
  'meta.sync': async (p) => {
    const { loginId } = payload.parse(p);
    const r = await syncLogin(loginId);
    // thrown so the queue tries again later; the message is the sync's own safe text
    if (r.retry) throw new Error(r.message);
  },
};

export async function queueSync(tx: Tx, loginId: string, trigger: 'daily' | 'connect', now: Date): Promise<void> {
  const day = now.toISOString().slice(0, 10);
  await enqueue(
    'meta.sync',
    { loginId, trigger },
    {
      tx,
      dedupeKey:
        trigger === 'connect' ? 'meta.sync:' + loginId + ':' + now.getTime() : 'meta.sync:' + loginId + ':' + day,
      maxAttempts: 4,
    },
  );
}

/** queue whatever Meta work is due at `now` (called every few minutes by the scheduler; must be idempotent) */
export async function scheduleMeta(now: Date): Promise<void> {
  if (now.getUTCHours() < DAILY_META_HOUR_UTC || metaMode() === 'off') return;
  const day = now.toISOString().slice(0, 10);
  // one statement, whatever the number of logins; the dedupe key makes repeat calls through the day add nothing
  await db().execute(sql`
    insert into jobs (kind, payload, run_at, dedupe_key, max_attempts)
    select 'meta.sync', jsonb_build_object('loginId', id, 'trigger', 'daily'), ${now.toISOString()}::timestamptz,
      'meta.sync:' || id || ':' || ${day}, 4
    from meta_logins where status = 'connected'
    on conflict (dedupe_key) do nothing`);
}
