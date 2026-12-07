/* AIC Creator Platform: the audit trail (R24). Written in the same transaction as the change it records, so a change
   and its record are saved together or not at all. Rows are append-only (a database trigger refuses edits).
   Never put secrets in before/after: pass only the fields that changed, and mask anything sensitive. */
import 'server-only';
import type { Tx } from '@/db/client';
import { auditLog } from '@/db/schema';
import type { Viewer } from './viewer';

export interface AuditEntry {
  action: string;
  entityType: string;
  entityId?: string | null;
  brandId?: string | null;
  before?: Record<string, unknown> | null;
  after?: Record<string, unknown> | null;
}

export async function audit(
  tx: Tx,
  actor: Pick<Viewer, 'userId' | 'role'> | null,
  entry: AuditEntry,
  ip?: string | null,
) {
  await tx.insert(auditLog).values({
    actorUserId: actor?.userId ?? null,
    actorRole: actor?.role ?? null,
    action: entry.action,
    entityType: entry.entityType,
    entityId: entry.entityId ?? null,
    brandId: entry.brandId ?? null,
    before: entry.before ?? null,
    after: entry.after ?? null,
    ip: ip ?? null,
  });
}
