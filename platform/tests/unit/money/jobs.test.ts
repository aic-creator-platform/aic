/* The money jobs: the daily recompute after 07:00 UTC (once per month per day, "today" in the money timezone), the
   recompute the Amazon sync and rule changes queue for one brand, and the job handler itself. */
import { and, eq, like } from 'drizzle-orm';
import { afterAll, describe, expect, it } from 'vitest';
import * as s from '@/db/schema';
import { db } from '@/lib/server/db';
import { MONEY_JOBS, queueStatementRecompute, RECOMPUTE_JOB, scheduleMoney } from '@/lib/server/money/jobs';
import { hasDb } from '../support/db';
import { closeDb, makeWorld, sale, statementOf } from './fixtures';

const jobsLike = (prefix: string) =>
  db()
    .select({ key: s.jobs.dedupeKey, payload: s.jobs.payload })
    .from(s.jobs)
    .where(and(eq(s.jobs.kind, RECOMPUTE_JOB), like(s.jobs.dedupeKey, prefix + '%')))
    .orderBy(s.jobs.dedupeKey);

describe.skipIf(!hasDb)('money jobs', () => {
  afterAll(closeDb);

  it('queues the current and previous month once a day, from 07:00 UTC', async () => {
    await scheduleMoney(new Date('2031-05-10T06:59:59Z'));
    expect(await jobsLike(RECOMPUTE_JOB + ':2031-0')).toEqual([]);
    await scheduleMoney(new Date('2031-05-10T07:00:00Z'));
    await scheduleMoney(new Date('2031-05-10T07:05:00Z'));
    await scheduleMoney(new Date('2031-05-10T23:55:00Z'));
    expect(await jobsLike(RECOMPUTE_JOB + ':2031-0')).toEqual([
      { key: 'statements.recompute:2031-04:2031-05-10', payload: { month: '2031-04', cause: 'schedule' } },
      { key: 'statements.recompute:2031-05:2031-05-10', payload: { month: '2031-05', cause: 'schedule' } },
    ]);
    await scheduleMoney(new Date('2031-05-11T07:00:00Z'));
    expect(await jobsLike(RECOMPUTE_JOB + ':2031-05:2031-05-11')).toHaveLength(1);
    // January's previous month is last December
    await scheduleMoney(new Date('2032-01-02T08:00:00Z'));
    expect((await jobsLike(RECOMPUTE_JOB + ':2031-12:2032-01-02')).length).toBe(1);
  });

  it('queues a brand’s recompute for the months a sync touched, once per sync run', async () => {
    const w = await makeWorld({ creators: 0 });
    const now = new Date('2026-11-05T10:00:00Z');
    const months = await queueStatementRecompute({
      brandId: w.brandId,
      from: '2026-10-20',
      to: '2026-11-05',
      runId: 'run-1',
      now,
    });
    expect(months).toEqual(['2026-10', '2026-11']);
    await queueStatementRecompute({
      brandId: w.brandId.toUpperCase(),
      from: '2026-10-20',
      to: '2026-11-05',
      runId: 'run-1',
      now,
    });
    const queued = await jobsLike(`${RECOMPUTE_JOB}:2026-1`);
    expect(queued.filter((j) => j.key?.endsWith(w.brandId + ':run-1'))).toEqual([
      {
        key: `statements.recompute:2026-10:${w.brandId}:run-1`,
        payload: { month: '2026-10', brandId: w.brandId, cause: 'sync' },
      },
      {
        key: `statements.recompute:2026-11:${w.brandId}:run-1`,
        payload: { month: '2026-11', brandId: w.brandId, cause: 'sync' },
      },
    ]);
    // the default: the last 30 days, never a month that hasn't started
    expect(await queueStatementRecompute({ brandId: w.brandId, now })).toEqual(['2026-10', '2026-11']);
    expect(await queueStatementRecompute({ brandId: w.brandId, from: '2026-11-01', to: '2026-12-31', now })).toEqual([
      '2026-11',
    ]);
    // a rule that starts in the future queues nothing; a rule from long ago reaches back 24 months at most
    expect(await queueStatementRecompute({ brandId: w.brandId, from: '2026-11-06', to: '2027-02-01', now })).toEqual(
      [],
    );
    const far = await queueStatementRecompute({ brandId: w.brandId, from: '2019-01-01', now, cause: 'rule' });
    expect(far).toHaveLength(24);
    expect([far[0], far[23]]).toEqual(['2024-12', '2026-11']);
    await expect(queueStatementRecompute({ brandId: 'nope', now })).rejects.toThrow();
    await expect(
      queueStatementRecompute({ brandId: w.brandId, from: '2026-11-05', to: '2026-11-01', now }),
    ).rejects.toThrow();
  });

  it('the job recomputes the month for the brand it names, and refuses a bad payload', async () => {
    const w = await makeWorld();
    await sale(w.creators[0].links.manychat, '2025-06-10', 10_000);
    await MONEY_JOBS[RECOMPUTE_JOB]({ month: '2025-06', brandId: w.brandId }, { jobId: 1 });
    expect(await statementOf(w.creators[0].id, w.brandId, '2025-06')).toMatchObject({
      status: 'final',
      commissionCents: 1_000,
      totalCents: 1_000,
    });
    // a month that hasn't started is skipped, not an error
    await expect(
      MONEY_JOBS[RECOMPUTE_JOB]({ month: '2099-01', cause: 'schedule' }, { jobId: 4 }),
    ).resolves.toBeUndefined();
    await expect(MONEY_JOBS[RECOMPUTE_JOB]({ month: '2025-6' }, { jobId: 2 })).rejects.toThrow();
    await expect(MONEY_JOBS[RECOMPUTE_JOB]({ month: '2025-06', brandId: "x' or 1=1" }, { jobId: 3 })).rejects.toThrow();
  });
});
