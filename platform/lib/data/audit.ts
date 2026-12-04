/* AIC Creator Platform: the audit trail (R24). Who changed what and when, with the value before and after, across
   commission rules, statements, payouts, invites, tracking links, connections, API keys and report emails.
   Stand-in events from Sep to Dec 4 2026 that agree with the figures on the other screens; stage 13 reads them
   from the database's event table and keeps the signatures. */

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
  | 'Report email';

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
];

/** One change, as the audit log and a brand's Activity tab show it. */
export interface AuditEvent {
  id: string;
  /** ISO 8601 with the offset it was recorded in (US Eastern) */
  at: string;
  actor: {
    name: string;
    /** null for the system */
    email: string | null;
    role: AuditActorRole;
  };
  /** a short key ("rate.changed") for code, and the label people read ("Rate changed") */
  action: { key: string; label: string };
  target: { type: AuditTargetType; label: string };
  /** the brand it belongs to, or null when it spans brands or none */
  brand: string | null;
  before: string | null;
  after: string | null;
  note?: string;
}

/* the people, as the users table lists them */
const P = {
  talia: { name: 'Talia Brennan', email: 'talia@aic.example', role: 'AIC admin' },
  owen: { name: 'Owen Marchetti', email: 'owen@aic.example', role: 'AIC admin' },
  lydia: { name: 'Lydia Sato', email: 'lydia@aic.example', role: 'AIC admin' },
  nathan: { name: 'Nathan Ellery', email: 'nathan@haverlyskin.example', role: 'Brand' },
  joanna: { name: 'Joanna Pike', email: 'joanna@haverlyskin.example', role: 'Brand' },
  ravi: { name: 'Ravi Anand', email: 'ravi@haverlyskin.example', role: 'Brand' },
  jonah: { name: 'Jonah Reid', email: 'jonah@tidewellfitness.example', role: 'Brand' },
  imani: { name: 'Imani Brooks', email: 'imani@mail.example', role: 'Creator' },
  rafe: { name: 'Rafe Donnelly', email: 'rafe.donnelly@mail.example', role: 'Creator' },
  yara: { name: 'Yara Haddad', email: 'yara.haddad@mail.example', role: 'Creator' },
  bree: { name: 'Bree Kowalski', email: 'bree.kowalski@mail.example', role: 'Creator' },
  system: { name: 'AIC', email: null, role: 'System' },
} satisfies Record<string, AuditEvent['actor']>;

const A = {
  rate: { key: 'rate.changed', label: 'Rate changed' },
  retainer: { key: 'retainer.changed', label: 'Retainer changed' },
  adjusted: { key: 'statement.adjusted', label: 'Adjustment added' },
  approved: { key: 'statement.approved', label: 'Approved' },
  locked: { key: 'statement.locked', label: 'Locked' },
  paid: { key: 'statement.paid', label: 'Paid' },
  payout: { key: 'payout.sent', label: 'Payout sent' },
  inviteSent: { key: 'invite.sent', label: 'Invite sent' },
  inviteAccepted: { key: 'invite.accepted', label: 'Invite accepted' },
  linksCreated: { key: 'link.created', label: 'Links created' },
  social: { key: 'social.connected', label: 'Account connected' },
  connected: { key: 'amazon.connected', label: 'Connected' },
  reconnected: { key: 'amazon.reconnected', label: 'Reconnected' },
  syncFailed: { key: 'amazon.sync_failed', label: 'Sync failed' },
  keyCreated: { key: 'apikey.created', label: 'Key created' },
  keyRevealed: { key: 'apikey.revealed', label: 'API key revealed' },
  reportSent: { key: 'report.sent', label: 'Report sent' },
} satisfies Record<string, AuditEvent['action']>;

const HS = 'Haverly Skin';
const HS_RECIPIENTS = 'nathan@haverlyskin.example, joanna@haverlyskin.example, ravi@haverlyskin.example';

/** "2026-12-03 16:12" in US Eastern, as ISO 8601 with its offset (daylight time ended Nov 1 2026) */
function at(local: string): string {
  const [day, time] = local.split(' ');
  return day + 'T' + time + ':00' + (day >= '2026-11-01' ? '-05:00' : '-04:00');
}

type Row = [
  when: string,
  actor: AuditEvent['actor'],
  action: AuditEvent['action'],
  type: AuditTargetType,
  label: string,
  brand: string | null,
  before: string | null,
  after: string | null,
  note?: string,
];

const ROWS: Row[] = [
  ['2026-12-04 09:05', P.nathan, A.keyRevealed, 'API key', 'Haverly Skin, Spreadsheet sync', HS, null, null],
  [
    '2026-12-04 08:12',
    P.system,
    A.syncFailed,
    'Amazon Ads',
    'Copperleaf Kitchen, Amazon.com',
    'Copperleaf Kitchen',
    'Connected',
    'Failed',
    'Figures are from the last good sync, at 7:12.',
  ],
  ['2026-12-03 16:12', P.talia, A.rate, 'Commission rule', 'Marcus Webb, link-in-bio', HS, '10%', '12%', 'Winter glow'],
  [
    '2026-12-03 08:00',
    P.system,
    A.reportSent,
    'Report email',
    'Weekly report, Nov 10 to Nov 16',
    HS,
    null,
    'Sent to 3 recipients',
    HS_RECIPIENTS,
  ],
  ['2026-12-02 14:36', P.talia, A.inviteSent, 'Invite', 'Cairnline Gear, brand setup', 'Cairnline Gear', null, 'Sent'],
  [
    '2026-12-02 11:31',
    P.lydia,
    A.approved,
    'Statement',
    'October 2026, 7 statements',
    null,
    'Final',
    'Approved',
    '$3,232.80 across Northfield Naturals, Hollow Creek Pets, Copperleaf Kitchen, Pipwell Baby and Fernway Home',
  ],
  [
    '2026-12-02 11:22',
    P.lydia,
    A.approved,
    'Statement',
    'Sadie Quinn, October 2026',
    HS,
    'Final',
    'Approved',
    '$512.35',
  ],
  [
    '2026-12-02 11:20',
    P.lydia,
    A.approved,
    'Statement',
    'Marcus Webb, October 2026',
    HS,
    'Final',
    'Approved',
    '$673.10',
  ],
  [
    '2026-12-01 15:40',
    P.owen,
    A.adjusted,
    'Statement',
    'Marcus Webb, October 2026',
    HS,
    '$688.90',
    '$673.10',
    'Refund on 1 order, −$15.80',
  ],
  [
    '2026-12-01 10:14',
    P.system,
    A.linksCreated,
    'Tracking link',
    'Bree Kowalski, Fresh start',
    'Tidewell Fitness',
    null,
    '3 links',
    'ManyChat, link-in-bio, Facebook bio button',
  ],
  [
    '2026-12-01 10:14',
    P.bree,
    A.inviteAccepted,
    'Invite',
    'Fresh start, Tidewell Fitness',
    'Tidewell Fitness',
    'Invited',
    'Accepted',
  ],
  [
    '2026-12-01 08:00',
    P.system,
    A.reportSent,
    'Report email',
    'Monthly report, November 2026',
    HS,
    null,
    'Sent to 3 recipients',
    HS_RECIPIENTS,
  ],
  [
    '2026-11-30 13:02',
    P.system,
    A.linksCreated,
    'Tracking link',
    'Rafe Donnelly, Spring reset',
    'Northfield Naturals',
    null,
    '3 links',
    'ManyChat, link-in-bio, Facebook bio button',
  ],
  [
    '2026-11-30 13:02',
    P.rafe,
    A.inviteAccepted,
    'Invite',
    'Spring reset, Northfield Naturals',
    'Northfield Naturals',
    'Invited',
    'Accepted',
  ],
  ['2026-11-29 19:48', P.bree, A.social, 'Social account', 'Instagram, @breekowalski', null, null, 'Connected'],
  [
    '2026-11-28 17:26',
    P.system,
    A.linksCreated,
    'Tracking link',
    'Omar Reyes, Fresh start',
    'Tidewell Fitness',
    null,
    '2 links',
    'ManyChat, link-in-bio',
  ],
  [
    '2026-11-26 10:48',
    P.jonah,
    A.connected,
    'Amazon Ads',
    'Tidewell Fitness, Amazon.com',
    'Tidewell Fitness',
    'Not connected',
    'Connected',
  ],
  [
    '2026-11-26 08:00',
    P.system,
    A.reportSent,
    'Report email',
    'Weekly report, Nov 3 to Nov 9',
    HS,
    null,
    'Sent to 3 recipients',
    HS_RECIPIENTS,
  ],
  [
    '2026-11-23 09:15',
    P.nathan,
    A.reconnected,
    'Amazon Ads',
    'Haverly Skin, seller, Amazon.com',
    HS,
    null,
    'Connected',
    'Advertiser profile: Haverly Skin, seller',
  ],
  [
    '2026-11-20 10:09',
    P.owen,
    A.paid,
    'Statement',
    'Imani Brooks, October 2026',
    HS,
    'Locked',
    'Paid',
    '$1,186.40 by PayPal, AIC-PAY-2611-P',
  ],
  [
    '2026-11-20 10:09',
    P.owen,
    A.payout,
    'Payout',
    'October 2026, PayPal, AIC-PAY-2611-P',
    null,
    'Locked',
    'Paid',
    '32 statements, $3,411.95',
  ],
  [
    '2026-11-20 10:02',
    P.owen,
    A.payout,
    'Payout',
    'October 2026, bank transfer, AIC-PAY-2611-B',
    null,
    'Locked',
    'Paid',
    '97 statements, $14,602.35',
  ],
  ['2026-11-20 08:47', P.nathan, A.keyCreated, 'API key', 'Haverly Skin, Spreadsheet sync', HS, null, 'Active'],
  [
    '2026-11-18 09:42',
    P.owen,
    A.locked,
    'Statement',
    'October 2026, 138 statements',
    null,
    'Approved',
    'Locked',
    '$19,299.75 across every brand',
  ],
  [
    '2026-11-18 09:40',
    P.owen,
    A.locked,
    'Statement',
    'Imani Brooks, October 2026',
    HS,
    'Approved',
    'Locked',
    '$1,186.40',
  ],
  [
    '2026-11-17 11:30',
    P.system,
    A.linksCreated,
    'Tracking link',
    'Yara Haddad, Retinol launch',
    HS,
    null,
    '3 links',
    'ManyChat, link-in-bio, Facebook bio button',
  ],
  ['2026-11-17 11:30', P.yara, A.inviteAccepted, 'Invite', 'Retinol launch, Haverly Skin', HS, 'Invited', 'Accepted'],
  [
    '2026-11-16 15:20',
    P.lydia,
    A.approved,
    'Statement',
    'Imani Brooks, October 2026',
    HS,
    'Final',
    'Approved',
    '$1,186.40',
  ],
  [
    '2026-11-14 12:05',
    P.owen,
    A.adjusted,
    'Statement',
    'Imani Brooks, October 2026',
    HS,
    '$1,208.80',
    '$1,186.40',
    'Refund on 1 order, −$22.40',
  ],
  ['2026-11-12 14:33', P.nathan, A.keyCreated, 'API key', 'Haverly Skin, Reporting key', HS, null, 'Active'],
  ['2026-11-09 18:22', P.yara, A.social, 'Social account', 'Instagram, @yarahaddad', null, null, 'Connected'],
  ['2026-11-02 09:30', P.owen, A.rate, 'Commission rule', 'Imani Brooks, ManyChat', HS, '10%', '12%', 'Winter glow'],
  [
    '2026-10-21 16:05',
    P.talia,
    A.rate,
    'Commission rule',
    'Sadie Quinn, Facebook bio button',
    HS,
    '8%',
    '10%',
    'Winter glow',
  ],
  ['2026-10-14 10:10', P.ravi, A.inviteAccepted, 'Invite', 'Ravi Anand, Haverly Skin team', HS, 'Invited', 'Accepted'],
  [
    '2026-10-13 16:45',
    P.owen,
    A.inviteSent,
    'Invite',
    'Ravi Anand, Haverly Skin team',
    HS,
    null,
    'Sent',
    'ravi@haverlyskin.example',
  ],
  [
    '2026-10-06 11:02',
    P.system,
    A.linksCreated,
    'Tracking link',
    'Imani Brooks, Winter glow',
    HS,
    null,
    '3 links',
    'ManyChat, link-in-bio, Facebook bio button',
  ],
  [
    '2026-10-06 11:02',
    P.imani,
    A.inviteAccepted,
    'Invite',
    'Winter glow, Haverly Skin',
    HS,
    'Invited',
    'Accepted',
    'ManyChat 10%, link-in-bio 10%, Facebook bio button 8%',
  ],
  [
    '2026-10-02 19:40',
    P.imani,
    A.social,
    'Social account',
    'Facebook, @imanimakes',
    null,
    null,
    'Connected',
    '12.6K followers',
  ],
  [
    '2026-09-29 14:20',
    P.talia,
    A.retainer,
    'Commission rule',
    'Rafe Donnelly, monthly retainer',
    'Northfield Naturals',
    '$250.00',
    '$400.00',
    'From October',
  ],
  [
    '2026-09-22 10:30',
    P.nathan,
    A.connected,
    'Amazon Ads',
    'Haverly Skin, seller, Amazon.com',
    HS,
    'Not connected',
    'Connected',
  ],
  [
    '2026-09-18 09:12',
    P.joanna,
    A.inviteAccepted,
    'Invite',
    'Joanna Pike, Haverly Skin team',
    HS,
    'Invited',
    'Accepted',
  ],
];

const EVENTS: AuditEvent[] = ROWS.map(([when, actor, action, type, label, brand, before, after, note], i) => ({
  id: 'evt-' + String(ROWS.length - i).padStart(3, '0'),
  at: at(when),
  actor,
  action,
  target: { type, label },
  brand,
  before,
  after,
  ...(note ? { note } : {}),
})).sort((a, b) => (a.at < b.at ? 1 : a.at > b.at ? -1 : 0));

const slug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-');

/** Every change across AIC, newest first. Returns stand-in data. */
export async function listAuditEvents(): Promise<AuditEvent[]> {
  return EVENTS;
}

/** One brand's changes (its links, rates, statements, reports and connections), newest first. Returns stand-in data. */
export async function listBrandActivity(brandId: string): Promise<AuditEvent[]> {
  return EVENTS.filter((e) => e.brand !== null && slug(e.brand) === brandId);
}
