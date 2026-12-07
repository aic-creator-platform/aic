/* AIC Creator Platform: audit rows and in-app notifications for many statements at once, one insert each, in the
   caller's transaction (the same rows lib/server/audit.ts and notifyUser write one at a time). A bulk lock of
   thousands of statements stays a handful of statements. */
import 'server-only';
import { sql } from 'drizzle-orm';
import type { Tx } from '@/db/client';
import type { AuditEntry } from '../audit';
import type { Viewer } from '../viewer';
import { jsonRows } from './sqlx';

const CHUNK = 5_000;

/** audit rows in the order given (actor null: the system) */
export async function auditMany(
  tx: Tx,
  actor: Pick<Viewer, 'userId' | 'role'> | null,
  entries: readonly AuditEntry[],
  ip?: string | null,
): Promise<void> {
  for (let i = 0; i < entries.length; i += CHUNK) {
    const rows = entries.slice(i, i + CHUNK).map((e) => ({
      action: e.action,
      entity_type: e.entityType,
      entity_id: e.entityId ?? null,
      brand_id: e.brandId ?? null,
      before: e.before ?? null,
      after: e.after ?? null,
    }));
    await tx.execute(sql`
      insert into audit_log (actor_user_id, actor_role, action, entity_type, entity_id, brand_id, before, after, ip)
      select ${actor?.userId ?? null}::uuid, ${actor?.role ?? null}::role, v.action, v.entity_type, v.entity_id,
        v.brand_id, v.before, v.after, ${ip ?? null}
      from rows from (
        jsonb_to_recordset(${jsonRows(rows)})
          as (action text, entity_type text, entity_id text, brand_id uuid, before jsonb, after jsonb)
      ) with ordinality as v(action, entity_type, entity_id, brand_id, before, after, n)
      order by v.n
    `);
  }
}

/** bell notifications, one per entry */
export async function notifyMany(
  tx: Tx,
  notes: readonly { userId: string; title: string; body: string; href: string }[],
): Promise<void> {
  for (let i = 0; i < notes.length; i += CHUNK) {
    const rows = notes
      .slice(i, i + CHUNK)
      .map((n) => ({ user_id: n.userId, title: n.title, body: n.body, href: n.href }));
    await tx.execute(sql`
      insert into notifications (user_id, title, body, href)
      select v.user_id, v.title, v.body, v.href
      from jsonb_to_recordset(${jsonRows(rows)}) as v(user_id uuid, title text, body text, href text)
    `);
  }
}
