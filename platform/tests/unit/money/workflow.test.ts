/* The statement workflow: approve, send back, lock, mark paid, refunds and adjustments. Each refuses the wrong
   moves (and the database refuses them too), changes all or nothing, writes audit rows and tells the creator. */
import { and, eq, inArray, sql } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import * as s from '@/db/schema';
import { db } from '@/lib/server/db';
import { sendStatementNotices } from '@/lib/server/money/notices';
import { computeMonth } from '@/lib/server/money/statements';
import {
  addAdjustment,
  approveStatements,
  lockStatements,
  markPaid,
  unapproveStatement,
} from '@/lib/server/money/workflow';
import type { Viewer } from '@/lib/server/viewer';
import { hasDb } from '../support/db';
import {
  auditRows,
  closeDb,
  makeUser,
  makeWorld,
  refusedByDb,
  sale,
  SETTINGS,
  statementOf,
  type World,
} from './fixtures';

const DEC7 = '2026-12-07'; // October: final, ready to lock (after Nov 28). November: open.
const ctx = (today = DEC7) => ({ today, settings: SETTINGS });

describe.skipIf(!hasDb)('statement workflow', () => {
  let admin: Viewer;
  afterAll(closeDb);
  beforeAll(async () => {
    admin = await makeUser('admin', 'Lee Carver');
  });

  /** a world whose creators each have an October statement (final as of Dec 7) of `cents` sales at 10% */
  async function october(creators = 1, cents = 100_000): Promise<World & { ids: string[] }> {
    const w = await makeWorld({ creators });
    for (const c of w.creators) await sale(c.links.manychat, '2026-10-10', cents);
    await computeMonth('2026-10', { brandIds: [w.brandId], ...ctx() });
    const ids: string[] = [];
    for (const c of w.creators) ids.push((await statementOf(c.id, w.brandId, '2026-10'))!.id);
    return { ...w, ids };
  }

  /** the audit actions on a statement, leaving out the statement run's own rows */
  const actions = async (id: string) =>
    (await auditRows(id)).map((r) => r.action).filter((a) => a !== 'statement.recompute');
  const status = async (id: string) =>
    (await db().select({ status: s.statements.status }).from(s.statements).where(eq(s.statements.id, id)))[0].status;

  it('refuses anyone but an admin', async () => {
    const w = await october();
    const brandUser = await makeUser('brand');
    const creator = { ...(await makeUser('creator')), creatorId: w.creators[0].id };
    for (const v of [brandUser, creator]) {
      await expect(approveStatements(v, w.ids, ctx())).rejects.toThrow(/access/);
      await expect(lockStatements(v, w.ids, ctx())).rejects.toThrow(/access/);
      await expect(markPaid(v, { ids: w.ids, paidOn: DEC7, method: 'paypal', reference: 'X' }, ctx())).rejects.toThrow(
        /access/,
      );
      await expect(
        addAdjustment(v, { statementId: w.ids[0], kind: 'adjustment', amountCents: 100, note: 'Bonus' }, ctx()),
      ).rejects.toThrow(/access/);
    }
    expect(await status(w.ids[0])).toBe('final');
  });

  it('approves final statements, writes the audit row, and leaves an approved one alone on a second click', async () => {
    const w = await october(2);
    expect(await approveStatements(admin, w.ids, { ...ctx(), ip: '203.0.113.9' })).toEqual({
      changed: 2,
      unchanged: 0,
    });
    const st = (await statementOf(w.creators[0].id, w.brandId, '2026-10'))!;
    expect(st).toMatchObject({ status: 'approved', approvedBy: admin.userId });
    const row = (await auditRows(w.ids[0])).find((r) => r.action === 'statement.approve');
    expect(row).toMatchObject({
      action: 'statement.approve',
      actorUserId: admin.userId,
      actorRole: 'admin',
      brandId: w.brandId,
      ip: '203.0.113.9',
      before: { status: 'final', totalCents: 10_000 },
      after: { status: 'approved', totalCents: 10_000 },
    });
    expect(await approveStatements(admin, w.ids, ctx())).toEqual({ changed: 0, unchanged: 2 });
  });

  it('refuses to approve a settling statement, and changes none of a mixed selection', async () => {
    const w = await october();
    await sale(w.creators[0].links.manychat, '2026-11-25', 5_000);
    await computeMonth('2026-11', { brandIds: [w.brandId], ...ctx() });
    const nov = (await statementOf(w.creators[0].id, w.brandId, '2026-11'))!;
    expect(nov.status).toBe('open');
    await expect(approveStatements(admin, [w.ids[0], nov.id], ctx())).rejects.toThrow(/still settling.*after Dec 14/);
    expect(await status(w.ids[0])).toBe('final');
    await expect(approveStatements(admin, [w.ids[0], crypto.randomUUID()], ctx())).rejects.toThrow(/no longer exist/);
    expect(await status(w.ids[0])).toBe('final');
  });

  it('keeps an approved statement as it was through a recompute, until it is sent back to review', async () => {
    const w = await october();
    const c = w.creators[0];
    await approveStatements(admin, w.ids, ctx());
    await sale(c.links['link-in-bio'], '2026-10-11', 50_000); // late restatement: +$40 at 8%
    const r = await computeMonth('2026-10', { brandIds: [w.brandId], ...ctx() });
    expect(r).toMatchObject({ skipped: 1, changedSinceApproval: 1 });
    const flagged = (await statementOf(c.id, w.brandId, '2026-10'))!;
    expect(flagged).toMatchObject({ status: 'approved', totalCents: 10_000 });
    expect(flagged.changedSinceApproval).toBeInstanceOf(Date);

    // restated back: the flag clears on the next run
    await sale(c.links['link-in-bio'], '2026-10-11', 0);
    expect((await computeMonth('2026-10', { brandIds: [w.brandId], ...ctx() })).changedSinceApproval).toBe(0);
    expect((await statementOf(c.id, w.brandId, '2026-10'))!.changedSinceApproval).toBeNull();
    await sale(c.links['link-in-bio'], '2026-10-11', 50_000);
    await computeMonth('2026-10', { brandIds: [w.brandId], ...ctx() });

    expect(await unapproveStatement(admin, w.ids[0], ctx())).toEqual({ status: 'final', totalCents: 14_000 });
    expect(await statementOf(c.id, w.brandId, '2026-10')).toMatchObject({
      status: 'final',
      approvedAt: null,
      approvedBy: null,
      changedSinceApproval: null,
      commissionCents: 14_000,
    });
    const rows = await auditRows(w.ids[0]);
    expect(rows.at(-1)).toMatchObject({
      action: 'statement.unapprove',
      before: { status: 'approved', totalCents: 10_000 },
      after: { status: 'final', totalCents: 14_000, cause: 'admin' },
    });
    await expect(unapproveStatement(admin, w.ids[0], ctx())).rejects.toThrow(/Only an approved/);
  });

  it('locks only when the month is ready, and only approved statements', async () => {
    const w = await october();
    await expect(lockStatements(admin, w.ids, ctx())).rejects.toThrow(/Approve these first/);
    await approveStatements(admin, w.ids, ctx());
    // October is final after Nov 14 and may lock after Nov 28
    await expect(lockStatements(admin, w.ids, ctx('2026-11-28'))).rejects.toThrow(/ready to lock after Nov 28/);
    expect(await status(w.ids[0])).toBe('approved');
    expect(await lockStatements(admin, w.ids, ctx('2026-11-29'))).toEqual({
      changed: 1,
      unchanged: 0,
      carriedForward: 0,
    });
    expect(await statementOf(w.creators[0].id, w.brandId, '2026-10')).toMatchObject({
      status: 'locked',
      lockedBy: admin.userId,
    });
    expect(await lockStatements(admin, w.ids, ctx())).toEqual({ changed: 0, unchanged: 1, carriedForward: 0 });
    expect(await actions(w.ids[0])).toEqual(['statement.approve', 'statement.lock']);
    expect((await auditRows(w.ids[0]))[0]).toMatchObject({
      action: 'statement.recompute',
      after: { cause: 'recompute' },
    });
  });

  it('tells the creator in the app at once and by email from a job, never twice', async () => {
    const w = await october(2);
    await approveStatements(admin, w.ids, ctx());
    await lockStatements(admin, w.ids, ctx());
    const notes = await db()
      .select()
      .from(s.notifications)
      .where(
        inArray(
          s.notifications.userId,
          w.creators.map((c) => c.userId),
        ),
      );
    expect(notes).toHaveLength(2);
    expect(notes[0]).toMatchObject({ title: 'Statement locked', href: '/creator/statements' });
    expect(notes[0].body).toMatch(/October 2026 statement from .* is locked at \$100\.00/);

    // one job for the emails, with statement ids and nothing personal
    const [job] = (await db().execute(sql`
      select id, payload from jobs where kind = 'statements.notify' and payload->'statementIds' ? ${w.ids[0]}
    `)) as unknown as { id: number; payload: { event: string; statementIds: string[] } }[];
    expect(job.payload.event).toBe('locked');
    expect([...job.payload.statementIds].sort()).toEqual([...w.ids].sort());
    expect(await sendStatementNotices(job.payload, job.id)).toBe(2);
    await sendStatementNotices(job.payload, job.id); // the job ran twice (a lost lease): still two emails
    const emails = (await db().execute(sql`
      select dedupe_key, payload::text as p from jobs where kind = 'email.send' and dedupe_key like ${'statements.notify:' + job.id + ':%'}
    `)) as unknown as { dedupe_key: string; p: string }[];
    expect(emails).toHaveLength(2);
    for (const e of emails) {
      expect(e.p).toMatch(/sealed/);
      expect(e.p + e.dedupe_key).not.toMatch(/@/);
    }
  });

  it('refuses to lock a statement whose figures changed after approval', async () => {
    const w = await october(2);
    await approveStatements(admin, w.ids, ctx());
    await sale(w.creators[1].links.manychat, '2026-10-10', 90_000); // Amazon restated: $1,000 -> $900
    await expect(lockStatements(admin, w.ids, ctx())).rejects.toThrow(/1 statement changed after approval/);
    expect(await status(w.ids[0])).toBe('approved'); // all or nothing
    await unapproveStatement(admin, w.ids[1], ctx());
    await approveStatements(admin, [w.ids[1]], ctx());
    expect(await lockStatements(admin, w.ids, ctx())).toEqual({ changed: 2, unchanged: 0, carriedForward: 0 });
    expect((await statementOf(w.creators[1].id, w.brandId, '2026-10'))!.totalCents).toBe(9_000);
  });

  it('is backed by the database: a locked statement, its lines and adjustments can’t change', async () => {
    const w = await october();
    await approveStatements(admin, w.ids, ctx());
    await lockStatements(admin, w.ids, ctx());
    const id = w.ids[0];
    expect(
      await refusedByDb(
        db().update(s.statements).set({ totalCents: 1, commissionCents: 1 }).where(eq(s.statements.id, id)),
      ),
    ).toMatch(/locked/);
    expect(
      await refusedByDb(db().update(s.statements).set({ status: 'final' }).where(eq(s.statements.id, id))),
    ).toMatch(/locked/);
    expect(await refusedByDb(db().delete(s.statementLines).where(eq(s.statementLines.statementId, id)))).toMatch(
      /locked/,
    );
    expect(
      await refusedByDb(
        db().insert(s.adjustments).values({ statementId: id, kind: 'refund', amountCents: -1, note: 'x' }),
      ),
    ).toMatch(/locked/);
    // and the recompute leaves it alone without tripping over it
    await sale(w.creators[0].links.manychat, '2026-10-12', 1_000);
    expect((await computeMonth('2026-10', { brandIds: [w.brandId], ...ctx() })).skipped).toBe(1);
  });

  it('is backed by the database: approved can’t jump to paid, final can’t jump to locked', async () => {
    const w = await october(2);
    await approveStatements(admin, [w.ids[0]], ctx());
    expect(
      await refusedByDb(
        db()
          .update(s.statements)
          .set({ status: 'paid', paidOn: DEC7, payoutMethod: 'paypal', lockedAt: new Date() })
          .where(eq(s.statements.id, w.ids[0])),
      ),
    ).toMatch(/locked before it is paid/);
    expect(
      await refusedByDb(
        db()
          .update(s.statements)
          .set({ status: 'locked', lockedAt: new Date(), approvedAt: new Date() })
          .where(eq(s.statements.id, w.ids[1])),
      ),
    ).toMatch(/approved before/);
    await expect(
      markPaid(admin, { ids: [w.ids[0]], paidOn: DEC7, method: 'paypal', reference: 'R' }, ctx()),
    ).rejects.toThrow(/Lock these before/);
  });

  it('marks locked statements paid: one batch per month, method and reference, with the total', async () => {
    const w = await october(3);
    // a November statement for the first creator, locked too (pretend the year moved on)
    await sale(w.creators[0].links.manychat, '2026-11-03', 20_000);
    await computeMonth('2026-11', { brandIds: [w.brandId], ...ctx('2026-12-30') });
    const nov = (await statementOf(w.creators[0].id, w.brandId, '2026-11'))!;
    await approveStatements(admin, [...w.ids, nov.id], ctx('2026-12-30'));
    await lockStatements(admin, [...w.ids, nov.id], ctx('2026-12-30'));

    const ref = 'AIC-PAY-' + w.brandId.slice(0, 6);
    const r = await markPaid(
      admin,
      { ids: [w.ids[0], w.ids[1], nov.id], paidOn: '2026-12-30', method: 'paypal', reference: ref },
      ctx('2026-12-30'),
    );
    expect(r.changed).toBe(3);
    expect(r.batches.map((b) => [b.month, b.statements, b.totalCents])).toEqual([
      ['2026-10', 2, 20_000],
      ['2026-11', 1, 2_000],
    ]);
    const paid = (await statementOf(w.creators[0].id, w.brandId, '2026-10'))!;
    expect(paid).toMatchObject({
      status: 'paid',
      paidOn: '2026-12-30',
      payoutMethod: 'paypal',
      payoutRef: ref,
      payoutBatchId: r.batches[0].id,
    });
    const [batch] = await db().select().from(s.payoutBatches).where(eq(s.payoutBatches.id, r.batches[0].id));
    expect(batch).toMatchObject({
      month: '2026-10-01',
      method: 'paypal',
      reference: ref,
      paidOn: '2026-12-30',
      totalCents: 20_000,
    });
    expect((await auditRows(w.ids[0])).at(-1)).toMatchObject({
      action: 'statement.pay',
      after: { status: 'paid', reference: ref, method: 'paypal', paidOn: '2026-12-30' },
    });
    expect((await auditRows(r.batches[0].id))[0]).toMatchObject({ action: 'payout_batch.create' });
    const notes = await db().select().from(s.notifications).where(eq(s.notifications.userId, w.creators[0].userId));
    expect(notes.find((n) => n.title === 'Payout recorded')?.body).toMatch(/2 of your statements, \$120\.00/);

    // a second click with the same details changes nothing; a different reference is refused
    expect(
      (
        await markPaid(
          admin,
          { ids: [w.ids[0]], paidOn: '2026-12-30', method: 'paypal', reference: ref },
          ctx('2026-12-30'),
        )
      ).changed,
    ).toBe(0);
    await expect(
      markPaid(
        admin,
        { ids: [w.ids[0]], paidOn: '2026-12-30', method: 'paypal', reference: 'OTHER' },
        ctx('2026-12-30'),
      ),
    ).rejects.toThrow(/already paid/);

    // the same reference later the same day adds to its batch; on another day it is refused
    await expect(
      markPaid(admin, { ids: [w.ids[2]], paidOn: '2026-12-29', method: 'paypal', reference: ref }, ctx('2026-12-30')),
    ).rejects.toThrow(/already used/);
    const more = await markPaid(
      admin,
      { ids: [w.ids[2]], paidOn: '2026-12-30', method: 'paypal', reference: ref },
      ctx('2026-12-30'),
    );
    expect(more.batches[0]).toMatchObject({ id: r.batches[0].id, totalCents: 30_000, statements: 1 });
    expect(
      await refusedByDb(db().update(s.statements).set({ payoutRef: 'changed' }).where(eq(s.statements.id, w.ids[0]))),
    ).toMatch(/paid/);
  });

  it('checks the payout details', async () => {
    const w = await october();
    await approveStatements(admin, w.ids, ctx());
    await lockStatements(admin, w.ids, ctx());
    const pay = (p: Partial<Parameters<typeof markPaid>[1]>) =>
      markPaid(admin, { ids: w.ids, paidOn: DEC7, method: 'bank', reference: 'B-1', ...p }, ctx());
    await expect(pay({ paidOn: '2026-12-09' })).rejects.toThrow(/future/);
    await expect(pay({ paidOn: '2026-02-30' })).rejects.toThrow(/date like/);
    await expect(pay({ paidOn: '2026-09-30' })).rejects.toThrow(/before the statement’s month/);
    await expect(pay({ reference: '  ' })).rejects.toThrow(/reference/);
    await expect(pay({ method: 'toString' as never })).rejects.toThrow(/PayPal/);
    await expect(pay({ ids: [] })).rejects.toThrow(/at least one/);
    expect(await status(w.ids[0])).toBe('locked');
    expect((await pay({ paidOn: '2026-12-08' })).changed).toBe(1); // a day's grace for time zones
  });

  it('adds refunds and adjustments with the audit before and after, and sends an approved statement back to review', async () => {
    const w = await october();
    const id = w.ids[0];
    const refund = await addAdjustment(
      admin,
      { statementId: id, kind: 'refund', amountCents: 2_240, note: 'Refund on 1 order' },
      ctx(),
    );
    expect(refund).toMatchObject({
      statementId: id,
      routed: false,
      sentBack: false,
      amountCents: -2_240,
      totalCents: 7_760,
      month: '2026-10',
    });
    expect(refund.message).toBe('Refund of $22.40 added. The total is now $77.60.');
    expect((await auditRows(id)).at(-1)).toMatchObject({
      action: 'adjustment.add',
      before: { adjustmentsCents: 0, totalCents: 10_000 },
      after: { kind: 'refund', amountCents: -2_240, adjustmentsCents: -2_240, totalCents: 7_760 },
    });

    await approveStatements(admin, [id], ctx());
    const fix = await addAdjustment(
      admin,
      { statementId: id, kind: 'adjustment', amountCents: -500, note: 'Correction' },
      ctx(),
    );
    expect(fix).toMatchObject({ routed: false, sentBack: true, amountCents: -500, totalCents: 7_260 });
    expect(fix.message).toBe(
      'Adjustment of -$5.00 added. The statement went back to review: approve it again before locking. The total is now $72.60.',
    );
    expect(await statementOf(w.creators[0].id, w.brandId, '2026-10')).toMatchObject({
      status: 'final',
      approvedAt: null,
      adjustmentsCents: -2_740,
      totalCents: 7_260,
    });
    expect((await actions(id)).slice(-3)).toEqual(['statement.approve', 'statement.unapprove', 'adjustment.add']);
    expect((await auditRows(id)).find((r) => r.action === 'statement.unapprove')).toMatchObject({
      after: { status: 'final', cause: 'adjustment' },
    });
    await expect(lockStatements(admin, [id], ctx())).rejects.toThrow(/Approve these first/);

    // the database refuses a refund that adds money, whoever writes it
    expect(
      await refusedByDb(
        db().insert(s.adjustments).values({ statementId: id, kind: 'refund', amountCents: 100, note: 'x' }),
      ),
    ).toMatch(/adjustments_refund_negative/);
    await expect(
      addAdjustment(admin, { statementId: id, kind: 'refund', amountCents: 0, note: 'x' }, ctx()),
    ).rejects.toThrow(/other than zero/);
    await expect(
      addAdjustment(admin, { statementId: id, kind: 'refund', amountCents: 5, note: ' ' }, ctx()),
    ).rejects.toThrow(/note/);
  });

  it('answers a repeated request id with the first adjustment, even when both arrive at once', async () => {
    const w = await october();
    const input = {
      statementId: w.ids[0],
      kind: 'refund' as const,
      amountCents: 1_000,
      note: 'Refund',
      requestId: crypto.randomUUID(),
    };
    const [a, b] = await Promise.all([addAdjustment(admin, input, ctx()), addAdjustment(admin, input, ctx())]);
    expect(b.adjustmentId).toBe(a.adjustmentId);
    const again = await addAdjustment(admin, input, ctx());
    expect(again).toMatchObject({
      adjustmentId: a.adjustmentId,
      statementId: w.ids[0],
      routed: false,
      totalCents: 9_000,
    });
    expect(again.message).toBe('Refund of $10.00 added. The total is now $90.00.');
    const rows = await db().select().from(s.adjustments).where(eq(s.adjustments.statementId, w.ids[0]));
    expect(rows).toHaveLength(1);
    expect((await statementOf(w.creators[0].id, w.brandId, '2026-10'))!.totalCents).toBe(9_000);
  });

  it('locks a negative month at $0, carries the balance forward, and settles it with no batch', async () => {
    const w = await october();
    const c = w.creators[0];
    await sale(c.links.manychat, '2026-11-20', 30_000); // November, open: $30.00
    await computeMonth('2026-11', { brandIds: [w.brandId], ...ctx() });
    const nov = (await statementOf(c.id, w.brandId, '2026-11'))!;
    await addAdjustment(admin, { statementId: w.ids[0], kind: 'refund', amountCents: 12_500, note: 'Returns' }, ctx());
    await approveStatements(admin, w.ids, ctx()); // October: $100.00 - $125.00 = -$25.00
    expect(await lockStatements(admin, w.ids, ctx())).toEqual({ changed: 1, unchanged: 0, carriedForward: 1 });

    expect(await statementOf(c.id, w.brandId, '2026-10')).toMatchObject({
      status: 'locked',
      commissionCents: 10_000,
      adjustmentsCents: -10_000,
      totalCents: 0,
    });
    const octAdj = await db().select().from(s.adjustments).where(eq(s.adjustments.statementId, w.ids[0]));
    expect(octAdj.map((a) => [a.kind, a.amountCents, a.note]).sort()).toEqual([
      ['adjustment', 2_500, 'Carried forward to November 2026'],
      ['refund', -12_500, 'Returns'],
    ]);
    expect(await statementOf(c.id, w.brandId, '2026-11')).toMatchObject({
      status: 'open',
      adjustmentsCents: -2_500,
      totalCents: 500,
    });
    const [novAdj] = await db().select().from(s.adjustments).where(eq(s.adjustments.statementId, nov.id));
    expect(novAdj).toMatchObject({
      kind: 'adjustment',
      amountCents: -2_500,
      note: 'Carried forward from October 2026',
    });
    expect((await auditRows(nov.id)).at(-1)).toMatchObject({
      action: 'adjustment.add',
      after: { cause: 'carry-forward', routedFrom: w.ids[0] },
    });

    // nothing is paid on $0: it settles with the payout details and no batch, and the creator isn't told of a payout
    const paid = await markPaid(admin, { ids: w.ids, paidOn: DEC7, method: 'paypal', reference: 'ZERO-1' }, ctx());
    expect(paid).toMatchObject({ changed: 1, settledAtZero: 1, batches: [] });
    expect(await statementOf(c.id, w.brandId, '2026-10')).toMatchObject({
      status: 'paid',
      paidOn: DEC7,
      payoutBatchId: null,
      totalCents: 0,
    });
    const told = await db().select().from(s.notifications).where(eq(s.notifications.userId, c.userId));
    expect(told.map((n) => n.title)).toEqual(['Statement locked']);
  });

  it('sends an adjustment on a locked statement to the next open one, and says so', async () => {
    const w = await october();
    const c = w.creators[0];
    await sale(c.links.manychat, '2026-11-20', 30_000);
    await computeMonth('2026-11', { brandIds: [w.brandId], ...ctx() });
    const nov = (await statementOf(c.id, w.brandId, '2026-11'))!;
    await approveStatements(admin, w.ids, ctx());
    await lockStatements(admin, w.ids, ctx());

    const r = await addAdjustment(
      admin,
      { statementId: w.ids[0], kind: 'refund', amountCents: 1_500, note: 'Late refund' },
      ctx(),
    );
    expect(r).toMatchObject({ statementId: nov.id, month: '2026-11', routed: true, totalCents: 3_000 - 1_500 });
    expect(r.message).toBe(
      'October 2026 is locked, so the refund of $15.00 went on November 2026’s statement. Its total is now $15.00.',
    );
    expect(await statementOf(c.id, w.brandId, '2026-10')).toMatchObject({
      status: 'locked',
      adjustmentsCents: 0,
      totalCents: 10_000,
    });
    const [adj] = await db().select().from(s.adjustments).where(eq(s.adjustments.statementId, nov.id));
    expect(adj).toMatchObject({ kind: 'refund', amountCents: -1_500, note: 'Late refund', createdBy: admin.userId });
    expect((await auditRows(nov.id)).at(-1)).toMatchObject({
      action: 'adjustment.add',
      after: { routedFrom: w.ids[0] },
    });

    // the recompute keeps it: November's total stays commission + adjustments
    await computeMonth('2026-11', { brandIds: [w.brandId], ...ctx() });
    expect(await statementOf(c.id, w.brandId, '2026-11')).toMatchObject({
      adjustmentsCents: -1_500,
      totalCents: 1_500,
    });
  });

  it('creates this month’s statement (worked out at once) when a paid creator has no open one', async () => {
    const w = await october();
    const c = w.creators[0];
    await sale(c.links.manychat, '2026-12-02', 7_000); // December sales: $7.00 at 10%
    await approveStatements(admin, w.ids, ctx());
    await lockStatements(admin, w.ids, ctx());
    await markPaid(admin, { ids: w.ids, paidOn: DEC7, method: 'wise', reference: 'W-' + w.brandId.slice(0, 6) }, ctx());

    const r = await addAdjustment(
      admin,
      { statementId: w.ids[0], kind: 'adjustment', amountCents: 2_500, note: 'Missed bonus' },
      ctx(),
    );
    expect(r).toMatchObject({ month: '2026-12', routed: true, totalCents: 700 + 2_500 });
    expect(r.message).toMatch(/^October 2026 is paid, so the adjustment of \$25\.00 went on December 2026’s statement/);
    expect(await statementOf(c.id, w.brandId, '2026-12')).toMatchObject({
      status: 'open',
      commissionCents: 700,
      adjustmentsCents: 2_500,
      totalCents: 3_200,
      lines: [{ placement: 'manychat', rateBps: 1000, baseCents: 7_000, amountCents: 700 }],
    });
  });

  it('skips an approved later statement when routing, and creates the open one after it', async () => {
    const w = await october();
    const c = w.creators[0];
    await sale(c.links.manychat, '2026-11-02', 10_000);
    await computeMonth('2026-11', { brandIds: [w.brandId], ...ctx('2026-12-30') });
    const nov = (await statementOf(c.id, w.brandId, '2026-11'))!;
    await approveStatements(admin, [w.ids[0], nov.id], ctx('2026-12-30'));
    await lockStatements(admin, [w.ids[0]], ctx('2026-12-30'));
    const r = await addAdjustment(
      admin,
      { statementId: w.ids[0], kind: 'refund', amountCents: 100, note: 'Refund' },
      ctx('2026-12-30'),
    );
    expect(r.month).toBe('2026-12');
    expect((await statementOf(c.id, w.brandId, '2026-11'))!.adjustmentsCents).toBe(0);
    const [{ n }] = (await db().execute(
      sql`select count(*)::int as n from statements where creator_id = ${c.id}::uuid and brand_id = ${w.brandId}::uuid`,
    )) as unknown as { n: number }[];
    expect(n).toBe(3);
    const rows = await db()
      .select({ status: s.statements.status })
      .from(s.statements)
      .where(and(eq(s.statements.creatorId, c.id), eq(s.statements.month, '2026-12-01')));
    expect(rows[0].status).toBe('open');
  });
});
