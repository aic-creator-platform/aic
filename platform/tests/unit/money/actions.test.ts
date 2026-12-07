/* The money server actions (lib/actions/money.ts): who may call them (the session is stood in for, since actions
   need a request), how the form fields are read, and what each answers. Uses the money settings' defaults and the
   real clock, on August 2025 (final and ready to lock by now), which only this file uses. */
import { vi } from 'vitest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { eq } from 'drizzle-orm';
import * as s from '@/db/schema';
import { db } from '@/lib/server/db';
import type { Viewer } from '@/lib/server/viewer';
import { hasDb } from '../support/db';
import { closeDb, makeUser, makeWorld, sale, statementOf, type World } from './fixtures';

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
    clientIp: vi.fn(async () => '198.51.100.7'),
  };
});

const actions = await import('@/lib/actions/money');

describe.skipIf(!hasDb)('money actions', () => {
  let admin: Viewer;
  let w: World;
  let ids: string[];
  afterAll(closeDb);

  beforeAll(async () => {
    admin = await makeUser('admin');
    w = await makeWorld({ creators: 2 });
    await sale(w.creators[0].links.manychat, '2025-08-05', 123_456);
    await sale(w.creators[1].links['link-in-bio'], '2025-08-06', 10_000);
    session.viewer = admin;
    const r = await actions.recomputeMonth({ month: '2025-08' });
    expect(r).toMatchObject({ ok: true, status: 'final' });
    ids = [];
    for (const c of w.creators) ids.push((await statementOf(c.id, w.brandId, '2025-08'))!.id);
  });

  it('checks the session before the fields, and refuses anyone but an admin', async () => {
    session.viewer = null;
    expect(await actions.approveStatements({ ids: 'not-an-id' })).toEqual({
      ok: false,
      error: 'Your session has ended. Sign in again.',
    });
    session.viewer = await makeUser('brand');
    expect(await actions.lockStatements({ ids })).toEqual({ ok: false, error: "You don't have access to that." });
    expect(await actions.exportFinanceCsv({ month: '2025-08' })).toEqual({
      ok: false,
      error: "You don't have access to that.",
    });
    session.viewer = { ...(await makeUser('creator')), creatorId: w.creators[0].id };
    expect(
      await actions.addAdjustment({ statement_id: ids[0], adjustment_type: 'refund', amount: '5', note: 'x' }),
    ).toEqual({
      ok: false,
      error: "You don't have access to that.",
    });
    session.viewer = admin;
  });

  it('reads the fields and answers with the field’s own message', async () => {
    expect(await actions.approveStatements({})).toEqual({ ok: false, error: 'Choose at least one statement.' });
    expect(await actions.approveStatements({ ids: ['nope'] })).toEqual({
      ok: false,
      error: 'That record no longer exists.',
    });
    expect(await actions.exportFinanceCsv({ month: '2025-13' })).toEqual({ ok: false, error: 'Choose a month.' });
    expect(await actions.markStatementsPaid({ ids, paid_on: '2025-02-30', method: 'paypal', reference: 'R' })).toEqual({
      ok: false,
      error: 'That date doesn’t exist.',
    });
    expect(await actions.markStatementsPaid({ ids, paid_on: '2025-09-30', method: 'cash', reference: 'R' })).toEqual({
      ok: false,
      error: 'Choose PayPal, bank transfer or Wise.',
    });
    expect(
      await actions.addAdjustment({ statement_id: ids[0], adjustment_type: 'refund', amount: '0', note: 'x' }),
    ).toEqual({
      ok: false,
      error: 'Enter an amount other than zero.',
    });
    expect(
      await actions.addAdjustment({ statement_id: ids[0], adjustment_type: 'refund', amount: '5', note: '' }),
    ).toEqual({
      ok: false,
      error: 'Add a note for the creator: it shows on their statement.',
    });
  });

  it('adds a refund (always off) and a signed adjustment from the form’s fields', async () => {
    const refund = await actions.addAdjustment({
      statement_id: ids[0],
      adjustment_type: 'refund',
      amount: '$22.40',
      note: 'Refund on 1 order',
    });
    expect(refund).toMatchObject({ ok: true, statementId: ids[0], routed: false, totalCents: 12_346 - 2_240 });
    const other = await actions.addAdjustment({
      statement_id: ids[0],
      adjustment_type: 'other',
      amount: '-1.06',
      note: 'Correction',
    });
    expect(other).toMatchObject({
      ok: true,
      totalCents: 12_346 - 2_240 - 106,
      message: 'Adjustment of -$1.06 added. The total is now $100.00.',
    });
  });

  it('takes a request id so a double submit adds the adjustment once', async () => {
    const request_id = crypto.randomUUID();
    const fields = { statement_id: ids[1], adjustment_type: 'other', amount: '1.00', note: 'Bonus', request_id };
    const first = await actions.addAdjustment(fields);
    const second = await actions.addAdjustment(fields);
    expect(first).toMatchObject({ ok: true, totalCents: 900 });
    expect(second).toEqual(first);
    expect(await actions.addAdjustment({ ...fields, request_id: 'not-a-uuid' })).toEqual({
      ok: false,
      error: 'Refresh the page and try again.',
    });
    // take it back off, so the totals below stay as they were
    expect(await actions.addAdjustment({ ...fields, amount: '-1.00', request_id: '' })).toMatchObject({
      totalCents: 800,
    });
  });

  it('approves, sends back, locks, records the payout and exports, saying how many changed', async () => {
    expect(await actions.approveStatements({ ids })).toEqual({
      ok: true,
      changed: 2,
      message: '2 statements approved.',
    });
    expect(await actions.approveStatements({ ids: ids[1] })).toEqual({
      ok: true,
      changed: 0,
      message: 'Those statements were already approved.',
    });
    expect(await actions.unapproveStatement({ statement_id: ids[1] })).toMatchObject({
      ok: true,
      status: 'final',
      totalCents: 800,
    });
    expect(await actions.lockStatements({ ids })).toMatchObject({
      ok: false,
      error: expect.stringMatching(/^Approve these first/),
    });
    await actions.approveStatements({ ids: [ids[1]] });
    expect(await actions.lockStatements({ ids })).toEqual({
      ok: true,
      changed: 2,
      carriedForward: 0,
      message: '2 statements locked.',
    });

    const paid = await actions.markStatementsPaid({
      ids,
      paid_on: '2025-09-20',
      method: 'bank',
      reference: 'AIC-PAY-2509-B',
    });
    expect(paid).toMatchObject({ ok: true, changed: 2, message: '2 statements marked paid, $108.00 in 1 batch.' });

    const csv = await actions.exportFinanceCsv({ month: '2025-08' });
    expect(csv).toMatchObject({ ok: true, filename: 'aic-statements-for-finance-2025-08.csv' });
    expect(
      (csv as { csv: string }).csv.split('\r\n').filter((l) => l.includes('"Bank transfer","AIC-PAY-2509-B"')),
    ).toHaveLength(2);

    const rows = await db().select().from(s.auditLog).where(eq(s.auditLog.entityId, ids[0]));
    expect(rows.map((r) => r.action)).toEqual([
      'statement.recompute',
      'adjustment.add',
      'adjustment.add',
      'statement.approve',
      'statement.lock',
      'statement.pay',
    ]);
    expect(rows.every((r) => r.ip === '198.51.100.7')).toBe(true);
  });
});
