/* AIC Creator Platform: queries behind the admin screens. Each returns stand-in data (stage 12) from copy.md's
   tables; stage 13 swaps the bodies for database and Amazon Ads calls and keeps the signatures. */
import { copyTable } from './source';
import type {
  DiscordPreview,
  PlatformSettings,
  AdminOverviewData,
  CommissionRuleView,
  InviteDraft,
  StatementMonths,
  TableData,
} from '@/lib/types';

/** Every brand with its marketplace, Amazon Ads state, counts, 30-day final sales and last sync. Returns stand-in data. */
export async function listBrands(): Promise<TableData> {
  return copyTable('Admin: brands (admin-brands.html)');
}

/** Creators, by view: all (page 1), invited, or applied. Returns stand-in data. */
export async function listCreators(view: 'all' | 'invited' | 'applied' = 'all'): Promise<TableData> {
  if (view === 'invited') return copyTable('Admin: creators (admin-creators.html) / Invited chip');
  if (view === 'applied') return copyTable('Admin: applications (admin-applications.html) / Chips');
  const t = copyTable('Admin: creators (admin-creators.html) / All, page 1');
  /* Imani Brooks signs in as imani@mail.example (lib/data/accounts.ts) */
  return {
    ...t,
    rows: t.rows.map((r) => r.map((v) => (v === 'imani.brooks@mail.example' ? 'imani@mail.example' : v))),
  };
}

/** One creator's links across campaigns. Returns stand-in data. */
export async function listCreatorLinks(_creatorId: string): Promise<TableData> {
  return copyTable('Admin: creator detail, Imani Brooks (admin-creator.html) / Links');
}

/** One creator's monthly statements. Returns stand-in data. */
export async function listCreatorStatements(_creatorId: string): Promise<TableData> {
  return copyTable('Admin: creator detail, Imani Brooks (admin-creator.html) / Statements');
}

/** Creator applications with their status and wait. Returns stand-in data. */
export async function listApplications(): Promise<TableData> {
  return copyTable('Admin: applications (admin-applications.html) / Chips');
}

/** Every campaign across brands. Returns stand-in data. */
export async function listAllCampaigns(): Promise<TableData> {
  return copyTable('Admin: campaigns (admin-campaigns.html) / Chips');
}

/** Tracking links across brands, page 1. Returns stand-in data. */
export async function listAllTrackingLinks(): Promise<TableData> {
  return copyTable('Admin: tracking links (admin-links.html)');
}

/** Statements for one month ("2026-10", "2026-11"). Returns stand-in data. */
export async function listStatements(month: '2026-10' | '2026-11'): Promise<TableData> {
  if (month === '2026-11') return copyTable('Admin: statements and payouts (admin-statements.html) / November 2026');
  /* October: locked statements paid in the Nov 20 batches carry Paid and the paid fields (Lens pass R08) */
  const t = copyTable('Admin: statements and payouts (admin-statements.html) / October 2026');
  const paid: Record<string, string[]> = {
    'Imani Brooks|Haverly Skin': ['Nov 20', 'PayPal', 'AIC-PAY-2611-P'],
    'Ana Ferreira|Northfield Naturals': ['Nov 20', 'Bank transfer', 'AIC-PAY-2611-B'],
  };
  return {
    ...t,
    head: [...t.head, 'Paid on', 'Method', 'Reference'],
    rows: t.rows.map((r) => {
      const p = paid[r[0] + '|' + r[1]];
      return p ? [...r.slice(0, 6), 'Paid', ...p] : [...r, '', '', ''];
    }),
  };
}

/** A payout batch: the statements paid together on one date by one method (Lens pass R08). */
export interface PayoutBatch {
  date: string;
  month: string;
  statements: number;
  total: number;
  method: 'Bank transfer' | 'PayPal';
  reference: string;
}

/** Payout batches, newest first. Returns stand-in data. */
export async function listPayoutBatches(): Promise<PayoutBatch[]> {
  return [
    {
      date: 'Nov 20',
      month: '2026-10',
      statements: 97,
      total: 14602.35,
      method: 'Bank transfer',
      reference: 'AIC-PAY-2611-B',
    },
    { date: 'Nov 20', month: '2026-10', statements: 32, total: 3411.95, method: 'PayPal', reference: 'AIC-PAY-2611-P' },
    {
      date: 'Oct 20',
      month: '2026-09',
      statements: 29,
      total: 8214.6,
      method: 'Bank transfer',
      reference: 'AIC-PAY-2610-B',
    },
    { date: 'Oct 20', month: '2026-09', statements: 9, total: 1627.55, method: 'PayPal', reference: 'AIC-PAY-2610-P' },
    {
      date: 'Sep 18',
      month: '2026-08',
      statements: 14,
      total: 3402.1,
      method: 'Bank transfer',
      reference: 'AIC-PAY-2609-B',
    },
    { date: 'Sep 18', month: '2026-08', statements: 5, total: 704.8, method: 'PayPal', reference: 'AIC-PAY-2609-P' },
  ];
}

/** A month's reconciliation: locked total against paid out, and the locked statements not yet paid that make up
    the difference (Lens pass R27). Returns stand-in data. */
export interface ReconMonth {
  month: string;
  label: string;
  statements: string;
  locked: number;
  paid: number;
  unpaid: { id: string; creator: string; brand: string; total: number; lockedOn: string }[];
}

/** Reconciliation by month, newest first, with the unpaid statements behind each difference. Returns stand-in data. */
export async function listReconMonths(): Promise<ReconMonth[]> {
  return [
    {
      month: '2026-10',
      label: 'October 2026',
      statements: '139 of 148 locked',
      locked: 20486.15,
      paid: 18014.3,
      unpaid: [
        { id: 'maya-lund', creator: 'Maya Lund', brand: 'Hollow Creek Pets', total: 342.75, lockedOn: 'Nov 18' },
        { id: 'ana-ferreira-hs', creator: 'Ana Ferreira', brand: 'Haverly Skin', total: 312.9, lockedOn: 'Nov 18' },
        { id: 'pia-lorenz', creator: 'Pia Lorenz', brand: 'Northfield Naturals', total: 268.7, lockedOn: 'Nov 18' },
        { id: 'leah-sandoval', creator: 'Leah Sandoval', brand: 'Pipwell Baby', total: 263.9, lockedOn: 'Nov 18' },
        { id: 'jonas-ek', creator: 'Jonas Ek', brand: 'Hollow Creek Pets', total: 254.35, lockedOn: 'Nov 19' },
        { id: 'carys-llewellyn', creator: 'Carys Llewellyn', brand: 'Pipwell Baby', total: 247.1, lockedOn: 'Nov 19' },
        { id: 'priya-raman', creator: 'Priya Raman', brand: 'Haverly Skin', total: 242.2, lockedOn: 'Nov 19' },
        { id: 'ben-adeyemi', creator: 'Ben Adeyemi', brand: 'Copperleaf Kitchen', total: 239.8, lockedOn: 'Nov 19' },
        {
          id: 'theo-lindqvist',
          creator: 'Theo Lindqvist',
          brand: 'Northfield Naturals',
          total: 236.45,
          lockedOn: 'Nov 19',
        },
        { id: 'grace-mwangi', creator: 'Grace Mwangi', brand: 'Copperleaf Kitchen', total: 63.7, lockedOn: 'Nov 19' },
      ],
    },
    {
      month: '2026-09',
      label: 'September 2026',
      statements: '38 of 38 locked',
      locked: 9842.15,
      paid: 9842.15,
      unpaid: [],
    },
    { month: '2026-08', label: 'August 2026', statements: '19 of 19 locked', locked: 4106.9, paid: 4106.9, unpaid: [] },
  ];
}

/** Locked totals against payouts, by month. Returns stand-in data. */
export async function listReconciliation(): Promise<TableData> {
  return copyTable('Admin: statements and payouts (admin-statements.html) / Reconciliation tab');
}

/** Weekly and monthly email report settings by brand. Returns stand-in data. */
export async function listReportSettings(): Promise<TableData> {
  return copyTable('Admin: reports (admin-reports.html)');
}

/** Sales, clicks and creator earnings, weekly or monthly, across brands. Returns stand-in data. */
export async function getTrends(per: 'weekly' | 'monthly'): Promise<TableData> {
  return copyTable(
    per === 'monthly'
      ? 'Admin: analytics (admin-analytics.html) / Trends, monthly, all brands'
      : 'Admin: analytics (admin-analytics.html) / Trends, weekly, all brands',
  );
}

/** Creator cohorts by month joined. Returns stand-in data. */
export async function listCohorts(): Promise<TableData> {
  return copyTable('Admin: analytics (admin-analytics.html) / Cohorts');
}

/** Users and roles. Returns stand-in data. */
export async function listUsers(): Promise<TableData> {
  const t = copyTable('Admin: users and roles (admin-users.html)');
  /* the accounts people sign in with (lib/data/accounts.ts) lead page 1; page 1 stays 20 rows */
  const rows = t.rows.map((r) =>
    r[1] === 'imani.brooks@mail.example' ? [r[0], 'imani@mail.example', ...r.slice(2)] : r,
  );
  return {
    ...t,
    rows: [
      ['Lee Carver', 'lee@aic.example', 'Admin', 'All brands', 'Just now', 'Active'],
      ['Ana Ruiz', 'ana@haverly.example', 'Brand', 'Haverly Skin', 'Just now', 'Active'],
      ...rows,
    ].slice(0, rows.length),
  };
}

/** Amazon Ads sync by brand. Returns stand-in data. */
export async function listSyncStatus(): Promise<TableData> {
  return copyTable('Admin: sync monitoring (admin-sync.html)');
}

/** Creators by status across every brand. Returns stand-in data. */
export async function getCreatorCounts(): Promise<{ all: number; active: number; invited: number; applied: number }> {
  return { all: 214, active: 199, invited: 9, applied: 6 };
}

/** Campaigns that have creators on them, for the creators filter. Returns stand-in data. */
export async function listCampaignNamesWithCreators(): Promise<string[]> {
  return [
    'Calm paws',
    'Cast iron basics',
    'Cozy corners',
    'Curl care',
    'First foods',
    'Holiday baking',
    'Holiday sets',
    'Morning routine',
    'Retinol launch',
    'Spring reset',
    'Summer shine',
    'Winter glow',
  ];
}

/** Tracking links across every brand. Returns stand-in data. */
export async function countAllTrackingLinks(): Promise<number> {
  return 1284;
}

/** The Invite creators dialog for a campaign: who to suggest, who is pre-picked, the default rates. Returns stand-in data. */
export async function getInviteDraft(_campaignId: string): Promise<InviteDraft> {
  return {
    campaign: 'Winter glow',
    endsOn: 'Dec 31',
    rates: { manychat: 12, 'facebook-bio-button': 8, 'link-in-bio': 10 },
    candidates: [
      { name: 'Rafe Donnelly', handle: 'rafedonnelly', campaigns: ['Morning routine', 'Spring reset'], picked: true },
      { name: 'Niamh Corrigan', handle: 'niamhcorrigan', campaigns: ['Morning routine'], picked: true },
      { name: 'Zuri Banks', handle: 'zuricurls', campaigns: ['Curl care'], picked: true },
      {
        name: 'Theo Lindqvist',
        handle: 'theo.lindq',
        photo: 'creators/creator-glasses-green-tee.jpg',
        campaigns: ['Holiday sets', 'Morning routine'],
        picked: false,
      },
      {
        name: 'Jade Okafor',
        handle: 'jadeokafor',
        photo: 'creators/creator-ring-light-phone.jpg',
        campaigns: ['Holiday sets', 'Morning routine'],
        picked: false,
      },
      {
        name: 'Lena Morales',
        handle: 'lenamorales',
        photo: 'creators/creator-phone-call-cream.jpg',
        campaigns: ['Holiday sets', 'Morning routine'],
        picked: false,
      },
      { name: 'Grace Mwangi', handle: 'gracemwangi', campaigns: ['Holiday sets'], picked: false },
      { name: 'Arjun Mehta', handle: 'arjuncooks', campaigns: ['Holiday baking', 'Cast iron basics'], picked: false },
    ],
  };
}

/** The admin overview across every brand. Returns stand-in data. */
export async function getAdminOverview(): Promise<AdminOverviewData> {
  return {
    month: 'November',
    earnings: 45708.64,
    settling: 14206.75,
    lockAfter: 'Dec 14',
    windowValues: [
      1151.98, 1305.39, 1418.4, 1334.18, 1242.93, 1187.24, 1215.93, 1091.87, 1111.22, 1167.29, 1047.12, 933.2, 715.77,
      552.51,
    ],
    sales: 238616,
    salesSettling: 168393,
    clicks: 182406,
    creatorsActive: 199,
    creatorsAll: 214,
    failed: { brand: 'Copperleaf Kitchen', failedAt: '8:12', lastGood: '7:12' },
    synced: [
      { brand: 'Haverly Skin', ago: '4 min ago' },
      { brand: 'Northfield Naturals', ago: '4 min ago' },
      { brand: 'Fernway Home', ago: '5 min ago' },
    ],
    syncedMore: 4,
    action: { applications: 6, toLock: 9, toLockMonth: 'October', notConnected: 2, failedSyncs: 1 },
  };
}

/** Statement months, newest first, with counts by status for the months the screen filters. Returns stand-in data. */
export async function getStatementMonths(): Promise<StatementMonths> {
  return {
    months: [
      { month: '2026-11', counts: { Settling: 171, Final: 0, Approved: 0, Locked: 0, Paid: 0 }, settling: true },
      { month: '2026-10', counts: { Settling: 0, Final: 0, Approved: 9, Locked: 10, Paid: 129 }, settling: false },
      { month: '2026-09', settling: false },
      { month: '2026-08', settling: false },
    ],
    current: '2026-10',
    lockAfter: 'Dec 14',
  };
}

/** Every creator's commission rule. Returns stand-in data. */
export async function listCommissionRules(): Promise<CommissionRuleView[]> {
  return [
    { creator: 'Imani Brooks', rates: { mc: 12, lib: 10, fb: 8 }, retainer: 500 },
    { creator: 'Marcus Webb', rates: { mc: 10, lib: 12, fb: 6 }, retainer: 250 },
    { creator: 'Rafe Donnelly', rates: { mc: 10, lib: 10, fb: 10 }, retainer: 400 },
    { creator: 'Sadie Quinn', rates: { mc: 12, lib: 8, fb: 10 }, retainer: 0 },
    { creator: 'Sam Whitlock', rates: { mc: 8, lib: 10, fb: 8 }, retainer: 250 },
    { creator: 'Theo Lindqvist', rates: { mc: 10, lib: 8, fb: 8 }, retainer: 0 },
  ];
}

/** Users across every role. Returns stand-in data. */
export async function countUsers(): Promise<number> {
  return 226;
}

/** Who gets an email when a brand's sync fails. Returns stand-in data. */
export async function getSyncAlerts(): Promise<{ enabled: boolean; recipients: string[] }> {
  return { enabled: true, recipients: ['talia@aic.example', 'owen@aic.example'] };
}

/** Platform settings: Discord alerts, white-label, subscription hooks. Returns stand-in data. */
export async function getPlatformSettings(): Promise<PlatformSettings> {
  return {
    discord: {
      webhookUrl: 'https://discord.example/api/webhooks/1309427716/aic-creator-alerts',
      onApplication: true,
      onStep: true,
    },
    whiteLabel: {
      productName: 'AIC Creator Platform',
      shortName: 'AIC',
      logoFile: 'aic-mark-512.png',
      main: '#0E1752',
      accent: '#1093FF',
    },
    subscriptions: { endpointUrl: 'https://billing.aic.example/hooks/subscriptions' },
  };
}

/** The latest application and onboarding step, as the Discord messages would show them. Returns stand-in data. */
export async function getDiscordPreview(): Promise<DiscordPreview> {
  return {
    application: {
      name: 'Celia Bramwell',
      handle: 'celia.bramwell',
      accounts: ['Instagram 31.4K', 'Facebook 12.9K'],
      placements: ['ManyChat', 'link-in-bio'],
    },
    step: {
      creator: 'Imani Brooks',
      campaign: 'Spring reset',
      brand: 'Northfield Naturals',
      placements: ['ManyChat', 'link-in-bio', 'Facebook bio button'],
    },
  };
}
