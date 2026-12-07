/* AIC Creator Platform: telling creators their statements are locked or paid.
   - In the action's transaction: one bell notification per creator (one insert) and one 'statements.notify' job
     ({ event, statementIds }: no personal data in the payload).
   - The job (outside any request) reads the statements, writes one email per creator, seals each and queues it.
     Each email's dedupe key carries the job id, so a job that runs twice never queues an email twice. */
import 'server-only';
import { sql } from 'drizzle-orm';
import { z } from 'zod';
import type { Tx } from '@/db/client';
import { db } from '../db';
import { noticeEmail } from '../email';
import { env } from '../env';
import { enqueue, kick } from '../jobs';
import { sealPayload } from '../payload';
import { notifyMany } from './bulk';
import { dayLabel, monthLabel } from './dates';
import { formatCents, toCents } from './maths';
import { isUuid, uuidArray } from './sqlx';

export const NOTIFY_JOB = 'statements.notify';
export type NoticeEvent = 'locked' | 'paid';

export const PAYOUT_LABEL: Record<string, string> = { paypal: 'PayPal', bank: 'Bank transfer', wise: 'Wise' };
const HREF = '/creator/statements';

export interface NoticeRow {
  id: string;
  creatorId: string;
  creatorName: string;
  creatorEmail: string;
  creatorUserId: string | null;
  brandName: string;
  /** "2026-11" */
  month: string;
  totalCents: number;
  paidOn: string | null;
  payoutMethod: string | null;
  payoutRef: string | null;
}

interface Notice {
  creatorId: string;
  userId: string | null;
  email: string;
  name: string;
  title: string;
  body: string;
  lines: string[];
}

/** one notice per creator for their statements in this event */
export function noticesFor(event: NoticeEvent, rows: readonly NoticeRow[]): Notice[] {
  const byCreator = new Map<string, NoticeRow[]>();
  for (const r of rows) byCreator.set(r.creatorId, [...(byCreator.get(r.creatorId) ?? []), r]);
  return [...byCreator.values()].map((list) => {
    const who = list[0];
    const total = list.reduce((s, r) => s + r.totalCents, 0);
    const how = (r: NoticeRow) =>
      `${formatCents(r.totalCents)} by ${PAYOUT_LABEL[r.payoutMethod ?? ''] ?? r.payoutMethod} on ${dayLabel(r.paidOn!)}`;
    const each = list.map(
      (r) =>
        `${monthLabel(r.month)} from ${r.brandName}: ` +
        (event === 'locked' ? formatCents(r.totalCents) : `${how(r)} (reference ${r.payoutRef})`),
    );
    const title =
      event === 'locked' ? (list.length === 1 ? 'Statement locked' : 'Statements locked') : 'Payout recorded';
    const body =
      list.length === 1
        ? event === 'locked'
          ? `Your ${monthLabel(who.month)} statement from ${who.brandName} is locked at ${formatCents(who.totalCents)}. This amount is final.`
          : `AIC paid your ${monthLabel(who.month)} statement from ${who.brandName}: ${how(who)}.`
        : event === 'locked'
          ? `${list.length} of your statements are locked, ${formatCents(total)} in all. These amounts are final.`
          : `AIC paid ${list.length} of your statements, ${formatCents(total)} in all.`;
    const lines = [
      `Hi ${who.creatorName},`,
      list.length === 1
        ? body
        : event === 'locked'
          ? `${list.length} of your statements are locked. These amounts are final:`
          : `AIC paid ${list.length} of your statements:`,
      ...(list.length === 1 ? [] : each),
      ...(event === 'locked' ? ['AIC pays locked statements by your payout method and records the payout here.'] : []),
    ];
    return {
      creatorId: who.creatorId,
      userId: who.creatorUserId,
      email: who.creatorEmail,
      name: who.creatorName,
      title,
      body,
      lines,
    };
  });
}

/** In the action's transaction: the bell notifications now, and the job that sends the emails. */
export async function queueStatementNotices(tx: Tx, event: NoticeEvent, rows: readonly NoticeRow[]): Promise<void> {
  if (!rows.length) return;
  const notices = noticesFor(event, rows);
  await notifyMany(
    tx,
    notices.filter((n) => n.userId).map((n) => ({ userId: n.userId!, title: n.title, body: n.body, href: HREF })),
  );
  await enqueue(NOTIFY_JOB, { event, statementIds: rows.map((r) => r.id) }, { tx });
}

const payloadSchema = z.object({
  event: z.enum(['locked', 'paid']),
  statementIds: z.array(z.string().refine(isUuid, 'not a statement id')).min(1).max(20_000),
});

/** The job: read the statements as they are now (frozen once locked) and queue one sealed email per creator. */
export async function sendStatementNotices(payload: Record<string, unknown>, jobId: number): Promise<number> {
  const p = payloadSchema.parse(payload);
  const rows = (await db().execute(sql`
    select s.id, s.creator_id, to_char(s.month, 'YYYY-MM') as month, s.total_cents::text as total,
      s.paid_on::text as paid_on, s.payout_method, s.payout_ref,
      c.name as creator_name, c.email as creator_email, c.user_id as creator_user_id, b.name as brand_name
    from statements s
    join creators c on c.id = s.creator_id
    join brands b on b.id = s.brand_id
    where s.id = any(${uuidArray(p.statementIds)})
    order by s.month, b.name
  `)) as unknown as Record<string, string | null>[];
  const notices = noticesFor(
    p.event,
    rows.map((r) => ({
      id: r.id!,
      creatorId: r.creator_id!,
      creatorName: r.creator_name!,
      creatorEmail: r.creator_email!,
      creatorUserId: r.creator_user_id,
      brandName: r.brand_name!,
      month: r.month!,
      totalCents: toCents(r.total),
      paidOn: r.paid_on,
      payoutMethod: r.payout_method,
      payoutRef: r.payout_ref,
    })),
  );
  const url = env().APP_URL + HREF;
  for (const n of notices) {
    const email = noticeEmail(n.email, n.title, n.lines, { label: 'See your statements', href: url });
    // the key names the job and the creator, never the address (payloads are sealed so addresses aren't in the clear)
    await enqueue('email.send', await sealPayload(email), { dedupeKey: `${NOTIFY_JOB}:${jobId}:${n.creatorId}` });
  }
  if (notices.length) kick();
  return notices.length;
}
