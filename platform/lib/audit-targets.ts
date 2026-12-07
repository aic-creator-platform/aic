/* AIC Creator Platform: the audit log's display types and the target types its filter lists. Client-safe (no
   server imports), so the audit log's filters can import the list as a value; lib/data/audit.ts builds the events. */

export type AuditActorRole = 'AIC admin' | 'Brand' | 'Creator' | 'System';

export type AuditTargetType =
  | 'Commission rule'
  | 'Statement'
  | 'Payout'
  | 'Invite'
  | 'Tracking link'
  | 'Social account'
  | 'Amazon Ads'
  | 'API key'
  | 'Report email'
  | 'Application'
  | 'Access request'
  | 'Campaign'
  | 'Creator'
  | 'Brand'
  | 'User'
  | 'Setting';

/** The target types in the order the filters list them. */
export const AUDIT_TARGET_TYPES: AuditTargetType[] = [
  'Commission rule',
  'Statement',
  'Payout',
  'Invite',
  'Tracking link',
  'Social account',
  'Amazon Ads',
  'API key',
  'Report email',
  'Application',
  'Access request',
  'Campaign',
  'Creator',
  'Brand',
  'User',
  'Setting',
];

/** One change, as the audit log and a brand's Activity tab show it. */
export interface AuditEvent {
  id: string;
  /** ISO 8601 with the offset of the money timezone it is shown in */
  at: string;
  actor: {
    name: string;
    /** null for the system */
    email: string | null;
    role: AuditActorRole;
  };
  /** a short key for code (it picks the pill's tone), and the label people read ("Rate changed") */
  action: { key: string; label: string };
  target: { type: AuditTargetType; label: string };
  /** the brand it belongs to, or null when it spans brands or none */
  brand: string | null;
  before: string | null;
  after: string | null;
  note?: string;
}
