/* The database refuses changes to frozen money records (db/migrations 0001 and 0003): a statement moves
   open -> approved -> locked -> paid one step at a time, and once locked only its payout can be recorded. The audit
   log can't be edited, deleted or truncated. */
import { eq, sql } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import * as s from '@/db/schema';
import { hasDb, testDb, uid } from './support/db';

/** Drizzle wraps Postgres errors ("Failed query: ..."); the database's own message is on the cause */
async function refused(q: PromiseLike<unknown>, pattern?: RegExp) {
  try {
    await q;
  } catch (e) {
    const err = e as { message?: string; cause?: { message?: string } };
    const message = err.cause?.message ?? err.message ?? '';
    if (pattern) expect(message).toMatch(pattern);
    return;
  }
  throw new Error('expected the database to refuse this');
}

describe.skipIf(!hasDb)('statement lock and audit triggers', () => {
  const { db, client } = testDb();
  let creatorId = '';
  let brandId = '';

  beforeAll(async () => {
    const id = uid();
    [{ id: brandId }] = await db
      .insert(s.brands)
      .values({ slug: 'b-' + id, name: 'Brand ' + id, initials: 'BR' })
      .returning({ id: s.brands.id });
    [{ id: creatorId }] = await db
      .insert(s.creators)
      .values({ slug: 'c-' + id, name: 'Creator ' + id, email: id + '@test.example', status: 'active' })
      .returning({ id: s.creators.id });
  });
  afterAll(() => client.end());

  async function statement(month: string, status: 'open' | 'approved' = 'open') {
    const [row] = await db
      .insert(s.statements)
      .values({
        creatorId,
        brandId,
        month,
        status,
        commissionCents: 10_000,
        retainerCents: 5_000,
        adjustmentsCents: -500,
        totalCents: 14_500,
        approvedAt: status === 'approved' ? new Date() : null,
      })
      .returning({ id: s.statements.id });
    // the rows the figures come from: locking checks they match
    await db
      .insert(s.statementLines)
      .values({ statementId: row.id, placement: 'manychat', rateBps: 1000, baseCents: 100_000, amountCents: 10_000 });
    await db.insert(s.adjustments).values({ statementId: row.id, kind: 'refund', amountCents: -500, note: 'refund' });
    return row.id;
  }
  const set = (id: string, v: Partial<typeof s.statements.$inferInsert>) =>
    db.update(s.statements).set(v).where(eq(s.statements.id, id));

  it('never creates a statement locked or paid', async () => {
    await refused(
      db.insert(s.statements).values({
        creatorId,
        brandId,
        month: '2026-01-01',
        status: 'locked',
        lockedAt: new Date(),
        approvedAt: new Date(),
      }),
    );
  });

  it('walks approved -> locked -> paid, and then freezes', async () => {
    const id = await statement('2026-02-01', 'approved');
    await set(id, { status: 'locked', lockedAt: new Date() });
    await refused(set(id, { totalCents: 1, commissionCents: -14_499 }), /locked/);
    await refused(set(id, { status: 'approved' }), /locked/);
    await refused(
      db.insert(s.adjustments).values({ statementId: id, kind: 'refund', amountCents: -100, note: 'late refund' }),
    );
    await refused(set(id, { changedSinceApproval: new Date() }), /locked/);
    await set(id, { status: 'paid', paidOn: '2026-03-20', payoutMethod: 'paypal', payoutRef: 'AIC-PAY-1' });
    await refused(set(id, { payoutRef: 'changed' }), /paid/);
    await refused(db.delete(s.statements).where(eq(s.statements.id, id)));
  });

  it('refuses locking figures that don’t match their lines and adjustments', async () => {
    const id = await statement('2026-06-01', 'approved');
    await db
      .insert(s.adjustments)
      .values({ statementId: id, kind: 'adjustment', amountCents: 777, note: 'not in the total' });
    await refused(set(id, { status: 'locked', lockedAt: new Date() }), /do not match/);
  });

  it('refuses skipping the lock (approved -> paid) and locking an unapproved statement', async () => {
    const a = await statement('2026-03-01', 'approved');
    await refused(set(a, { status: 'paid', paidOn: '2026-04-20', payoutMethod: 'bank', lockedAt: new Date() }));
    const b = await statement('2026-04-01');
    await refused(set(b, { status: 'locked', lockedAt: new Date(), approvedAt: new Date() }), /approved before/);
  });

  it('keeps an open statement editable', async () => {
    const id = await statement('2026-05-01');
    await db.insert(s.adjustments).values({ statementId: id, kind: 'adjustment', amountCents: 250, note: 'bonus' });
    await set(id, { commissionCents: 12_000, totalCents: 16_750, adjustmentsCents: -250 });
  });

  it('refuses deleting or shrinking a payout batch', async () => {
    const [b] = await db
      .insert(s.payoutBatches)
      .values({
        month: '2026-02-01',
        method: 'paypal',
        reference: 'T-' + uid(),
        paidOn: '2026-03-20',
        totalCents: 1000,
      })
      .returning({ id: s.payoutBatches.id });
    await db.update(s.payoutBatches).set({ totalCents: 2000 }).where(eq(s.payoutBatches.id, b.id));
    await refused(db.update(s.payoutBatches).set({ totalCents: 1 }).where(eq(s.payoutBatches.id, b.id)), /only grow/);
    await refused(db.delete(s.payoutBatches).where(eq(s.payoutBatches.id, b.id)), /cannot be deleted/);
  });

  it('refuses truncating money tables and the audit log', async () => {
    await refused(db.execute(sql`truncate statements cascade`));
    await refused(db.execute(sql`truncate audit_log`));
  });

  it('keeps the audit log append-only', async () => {
    const [row] = await db
      .insert(s.auditLog)
      .values({ action: 'test.event', entityType: 'test' })
      .returning({ id: s.auditLog.id });
    await refused(db.update(s.auditLog).set({ action: 'edited' }).where(eq(s.auditLog.id, row.id)), /append-only/);
    await refused(db.delete(s.auditLog).where(eq(s.auditLog.id, row.id)), /append-only/);
  });
});
