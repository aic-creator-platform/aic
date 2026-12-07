'use server';
/* AIC Creator Platform: statements, adjustments and payouts. Admins only: each action checks the signed-in admin
   before it reads the fields, then hands over to lib/server/money (which checks the role again, works in one
   transaction and writes the audit log). Bulk actions change every statement or none, and say how many changed.
   The fields and answers are listed in build/backend/money.md. */
import { z } from 'zod';
import { dollarsCents, isoDate, list, runAction, text, uuid } from '@/lib/server/action';
import { isMonthKey, isRealDate } from '@/lib/server/money/dates';
import { financeExport } from '@/lib/server/money/export';
import { formatCents } from '@/lib/server/money/maths';
import * as workflow from '@/lib/server/money/workflow';
import { ActionError, clientIp, requireActor, type Viewer } from '@/lib/server/viewer';
import type { Fields } from './types';

/** the admin first, then the fields, so someone without access learns nothing about the form */
function asAdmin<S extends z.ZodType, R extends object>(
  name: string,
  schema: S,
  f: Fields,
  fn: (v: z.infer<S>, actor: Viewer, ip: string | null) => Promise<R>,
) {
  return runAction(name, z.unknown(), f, async () => {
    const actor = await requireActor('admin');
    const parsed = schema.safeParse(f ?? {});
    if (!parsed.success) throw new ActionError(parsed.error.issues[0]?.message || 'Check the form and try again.');
    return fn(parsed.data, actor, await clientIp());
  });
}

const statementIds = list(uuid).pipe(
  z
    .array(z.string())
    .min(1, 'Choose at least one statement.')
    .max(workflow.MAX_BULK, `Choose ${workflow.MAX_BULK.toLocaleString('en-US')} or fewer statements at a time.`),
);
const month = z.string().trim().refine(isMonthKey, 'Choose a month.');
const plural = (n: number, one: string, many = one + 's') => n + ' ' + (n === 1 ? one : many);

/* ---- refunds and adjustments ---- */

const adjustmentSchema = z.object({
  statement_id: uuid,
  adjustment_type: z.enum(['refund', 'adjustment', 'other'], { error: 'Choose refund or other.' }),
  amount: dollarsCents.refine((n) => n !== 0, 'Enter an amount other than zero.'),
  note: text(200, 'Add a note for the creator: it shows on their statement.'),
  /** the form's one-time id (crypto.randomUUID() when the dialog opens): a double submit answers with the first */
  request_id: z
    .string()
    .trim()
    .optional()
    .transform((v) => v || undefined)
    .pipe(z.uuid('Refresh the page and try again.').optional()),
});

/** Fields: statement_id, adjustment_type (refund | other), amount ("22.40"; a refund is always taken off, other is
    signed as typed), note, request_id (optional uuid). An approved statement goes back to review. Answers the statement it went on and a message, which says when a locked or paid
    statement sent it to the next open one. */
export async function addAdjustment(f: Fields) {
  return asAdmin('addAdjustment', adjustmentSchema, f, async (v, actor, ip) => {
    const r = await workflow.addAdjustment(
      actor,
      {
        statementId: v.statement_id,
        kind: v.adjustment_type === 'refund' ? 'refund' : 'adjustment',
        amountCents: v.amount,
        note: v.note,
        requestId: v.request_id,
      },
      { ip },
    );
    return {
      statementId: r.statementId,
      month: r.month,
      routed: r.routed,
      sentBack: r.sentBack,
      totalCents: r.totalCents,
      message: r.message,
    };
  });
}

/* ---- approve, send back, lock ---- */

/** Fields: ids (one or more statement ids). Final statements become approved. */
export async function approveStatements(f: Fields) {
  return asAdmin('approveStatements', z.object({ ids: statementIds }), f, async (v, actor, ip) => {
    const r = await workflow.approveStatements(actor, v.ids, { ip });
    return {
      changed: r.changed,
      message: r.changed ? plural(r.changed, 'statement') + ' approved.' : 'Those statements were already approved.',
    };
  });
}

/** Fields: statement_id. An approved statement goes back to review and is worked out again. */
export async function unapproveStatement(f: Fields) {
  return asAdmin('unapproveStatement', z.object({ statement_id: uuid }), f, async (v, actor, ip) => {
    const r = await workflow.unapproveStatement(actor, v.statement_id, { ip });
    return {
      status: r.status,
      totalCents: r.totalCents,
      message: 'Back in review. Total: ' + formatCents(r.totalCents) + '.',
    };
  });
}

/** Fields: ids. Approved statements whose month is ready to lock become locked; the creators are told. */
export async function lockStatements(f: Fields) {
  return asAdmin('lockStatements', z.object({ ids: statementIds }), f, async (v, actor, ip) => {
    const r = await workflow.lockStatements(actor, v.ids, { ip });
    return {
      changed: r.changed,
      carriedForward: r.carriedForward,
      message: r.changed
        ? plural(r.changed, 'statement') +
          ' locked.' +
          (r.carriedForward
            ? ` ${plural(r.carriedForward, 'negative balance')} carried forward to the next statement.`
            : '')
        : 'Those statements were already locked.',
    };
  });
}

/* ---- payouts ---- */

const paidSchema = z.object({
  ids: statementIds,
  paid_on: isoDate.refine(isRealDate, 'That date doesn’t exist.'),
  method: z.enum(['paypal', 'bank', 'wise'], { error: 'Choose PayPal, bank transfer or Wise.' }),
  reference: text(100, 'Enter the payout reference.'),
});

/** Fields: ids, paid_on (YYYY-MM-DD), method (paypal | bank | wise), reference. Records a payout AIC already sent:
    the locked statements become paid, in one batch per month, method and reference. No money moves. */
export async function markStatementsPaid(f: Fields) {
  return asAdmin('markStatementsPaid', paidSchema, f, async (v, actor, ip) => {
    const r = await workflow.markPaid(
      actor,
      { ids: v.ids, paidOn: v.paid_on, method: v.method, reference: v.reference },
      { ip },
    );
    const total = r.batches.reduce((s, b) => s + b.totalCents, 0);
    const owed = r.changed - r.settledAtZero;
    return {
      changed: r.changed,
      settledAtZero: r.settledAtZero,
      batches: r.batches,
      message: r.changed
        ? (owed
            ? `${plural(owed, 'statement')} marked paid, ${formatCents(total)} in ${plural(r.batches.length, 'batch', 'batches')}.`
            : '') +
          (r.settledAtZero ? `${owed ? ' ' : ''}${plural(r.settledAtZero, 'statement')} at $0.00 settled.` : '')
        : 'Those statements were already marked paid.',
    };
  });
}

/* ---- finance export and recompute ---- */

/** Fields: month ("2026-11"). Answers the CSV for the finance team and its file name. */
export async function exportFinanceCsv(f: Fields) {
  return asAdmin('exportFinanceCsv', z.object({ month }), f, async (v, actor, ip) => {
    const r = await financeExport(actor, v.month, { ip });
    return { filename: r.filename, csv: r.csv };
  });
}

/** Fields: month. Works the month's open and final statements out again now. */
export async function recomputeMonth(f: Fields) {
  return asAdmin('recomputeMonth', z.object({ month }), f, async (v, actor, ip) => {
    const r = await workflow.recomputeStatements(actor, v.month, { ip });
    return {
      statements: r.statements,
      created: r.created,
      status: r.status,
      message: `${plural(r.statements, 'statement')} worked out again (${r.created} new).`,
    };
  });
}
