/* AIC Creator Platform: the printable brand reports (R16) and their send history. Each function returns stand-in
   data built from the brand report emails (getMonthlyReport), the 30-day series behind the overview and the
   statement rows, so the PDF agrees with the rest of the app. Stage 13 swaps the bodies and keeps the signatures. */
import { CLICKS, SALES, FINAL_DAYS } from './standins';
import { getMonthlyReport, getBrandOverview, listReportRecipients } from './brand';
import { listBrands, listReportSettings, listStatements } from './admin';
import type { PlacementKind } from '@/lib/types';

export type ReportKind = 'Weekly' | 'Monthly';
export type StatementState = 'Settling' | 'Approved' | 'Locked' | 'Paid';

export interface BrandReport {
  brandId: string;
  brand: string;
  /** "2026-11" or "2026-W47" */
  period: string;
  kind: ReportKind;
  /** "November 2026" or "Nov 16 to Nov 22, 2026" */
  label: string;
  statusNote: string;
  kpis: { salesFinal: number; salesSettling: number; clicks: number; commission: number; activeCreators: number };
  /** one bar per day */
  series: { label: string; final: number; settling: number }[];
  creators: { name: string; clicks: number; sales: number; commission: number }[];
  places: {
    placement: PlacementKind;
    name: string;
    clicks: number;
    sales: number;
    settling: number;
    commission: number;
  }[];
  statements: {
    month: string;
    rows: { status: StatementState; count: number; total: number }[];
    count: number;
    total: number;
  };
  generated: string;
}

export interface ReportHistoryRow {
  brand: string;
  brandId: string;
  period: string;
  label: string;
  kind: ReportKind;
  generated: string;
  sentTo: string;
  status: 'Sent' | 'Generating' | 'Failed';
  note?: string;
}

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];
const SHORT = MONTHS.map((m) => m.slice(0, 3));
const PLACE_NAMES: Record<PlacementKind, string> = {
  manychat: 'ManyChat',
  'link-in-bio': 'Link-in-bio',
  'facebook-bio-button': 'Facebook bio button',
};
/** the month's sales against November's, for months before it (all final by now) */
const MONTH_FACTOR: Record<string, number> = { '2026-08': 0.79, '2026-09': 0.86, '2026-10': 0.94, '2026-11': 1 };
const HAVERLY_30_DAYS = 28346.25;
/** the last day with figures (Dec 2) and the last final day (Nov 18), as the overview shows them */
const LAST_DAY = Date.UTC(2026, 11, 2);
const LAST_FINAL = Date.UTC(2026, 10, 2 + FINAL_DAYS);
const DAY = 86400000;

export const slugOf = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
const ym = (t: number) => {
  const d = new Date(t);
  return d.getUTCFullYear() + '-' + String(d.getUTCMonth() + 1).padStart(2, '0');
};
const short = (t: number) => SHORT[new Date(t).getUTCMonth()] + ' ' + new Date(t).getUTCDate();
const parseMoney = (s: string) => {
  const n = parseFloat(s.replace(/[^0-9.]/g, '')) || 0;
  return /^[−-]/.test(s.trim()) ? -n : n;
};
const round2 = (v: number) => Math.round(v * 100) / 100;

/** Monday of an ISO week (2026 starts on a Thursday, so week 1 starts Dec 29, 2025) */
const weekStart = (year: number, week: number) => {
  const jan4 = Date.UTC(year, 0, 4);
  const dow = (new Date(jan4).getUTCDay() + 6) % 7;
  return jan4 - dow * DAY + (week - 1) * 7 * DAY;
};
/** Haverly Skin's day: November is scaled so its final days sum to the monthly email's final figure and its
    settling days to its settling figure; earlier months follow November's shape at MONTH_FACTOR. */
async function haverlyDays() {
  const m = await getMonthlyReport('haverly-skin');
  const novClicks = m.places.reduce((a, p) => a + p.clicks, 0);
  const base = (d: number) => (d >= 3 ? SALES[d - 3] : SALES[d - 1] * (d === 1 ? 0.97 : 1.02));
  const baseC = (d: number) => (d >= 3 ? CLICKS[d - 3] : CLICKS[d - 1]);
  const finalDays = 2 + FINAL_DAYS;
  let bf = 0;
  let bs = 0;
  let bc = 0;
  for (let d = 1; d <= 30; d++) {
    if (d <= finalDays) bf += base(d);
    else bs += base(d);
    bc += baseC(d);
  }
  const kf = m.final / bf;
  const ks = m.settling / bs;
  const kc = novClicks / bc;
  const novTotal = m.final + m.settling;
  return (t: number): { sales: number; clicks: number } | null => {
    if (t > LAST_DAY) return null;
    const d = new Date(t);
    const key = ym(t);
    const dom = d.getUTCDate();
    if (key === '2026-11') return { sales: base(dom) * (dom <= finalDays ? kf : ks), clicks: baseC(dom) * kc };
    if (key === '2026-12') return { sales: SALES[28 + dom - 1] * ks, clicks: CLICKS[28 + dom - 1] * kc };
    const f = MONTH_FACTOR[key] ?? 0.75;
    const days = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate();
    const share = base(((dom - 1) % 30) + 1) / (bf + bs);
    return {
      sales: novTotal * f * share * (30 / days),
      clicks: novClicks * f * (baseC(((dom - 1) % 30) + 1) / bc) * (30 / days),
    };
  };
}

/** a brand's statement rows for a month, by status; months before October are all paid by now */
async function statementRows(brand: string, month: string) {
  const src = month === '2026-11' ? '2026-11' : '2026-10';
  const t = await listStatements(src);
  const bi = t.head.indexOf('Brand');
  const ci = t.head.indexOf('Creator');
  const ti = t.head.indexOf('Total');
  const mi = t.head.indexOf('Commission');
  const si = t.head.indexOf('Status');
  const scale = month < '2026-10' ? (MONTH_FACTOR[month] ?? 0.75) / MONTH_FACTOR['2026-10'] : 1;
  return t.rows
    .filter((r) => r[bi] === brand)
    .map((r) => {
      const raw = si >= 0 ? r[si] : src === '2026-11' ? 'Settling' : 'Approved';
      const status: StatementState =
        month < '2026-10'
          ? 'Paid'
          : ((['Settling', 'Approved', 'Locked', 'Paid'] as StatementState[]).find((s) => raw.includes(s)) ??
            'Settling');
      return { creator: r[ci], status, total: parseMoney(r[ti]) * scale, commission: parseMoney(r[mi]) * scale };
    });
}

async function brandFor(brandId: string) {
  const t = await listBrands();
  const row = t.rows.find((r) => slugOf(r[0]) === brandId) ?? t.rows.find((r) => r[0] === 'Haverly Skin')!;
  const fi = t.head.findIndex((h) => h.startsWith('Final sales'));
  const ci = t.head.indexOf('Creators');
  return {
    name: row[0],
    id: slugOf(row[0]),
    ratio: parseMoney(row[fi]) / HAVERLY_30_DAYS,
    creators: parseInt(row[ci], 10) || 0,
  };
}

/** The months and weeks a brand can download, newest first: the last 8 full weeks and August to November 2026. */
export function listReportPeriods(): { value: string; label: string; kind: ReportKind }[] {
  const weeks = [];
  for (let w = 48; w > 40; w--)
    weeks.push({ value: '2026-W' + w, label: periodLabel('2026-W' + w), kind: 'Weekly' as const });
  const months = ['2026-11', '2026-10', '2026-09', '2026-08'].map((v) => ({
    value: v,
    label: periodLabel(v),
    kind: 'Monthly' as const,
  }));
  return [...months, ...weeks];
}

function normalise(period: string) {
  const w = /^(\d{4})-W(\d{1,2})$/.exec(period);
  if (w) return '2026-W' + Math.min(49, Math.max(31, parseInt(w[2], 10)));
  if (/^\d{4}-\d{2}$/.test(period)) return period < '2026-08' ? '2026-08' : period > '2026-11' ? '2026-11' : period;
  return '2026-11';
}

function periodRange(period: string): { from: number; to: number; kind: ReportKind } {
  const w = /^(\d{4})-W(\d{2})$/.exec(period);
  if (w) {
    const from = weekStart(+w[1], +w[2]);
    return { from, to: from + 6 * DAY, kind: 'Weekly' };
  }
  const [y, m] = period.split('-').map(Number);
  return { from: Date.UTC(y, m - 1, 1), to: Date.UTC(y, m, 0), kind: 'Monthly' };
}

function periodLabel(period: string) {
  const r = periodRange(normalise(period));
  if (r.kind === 'Monthly') return MONTHS[new Date(r.from).getUTCMonth()] + ' ' + new Date(r.from).getUTCFullYear();
  return short(r.from) + ' to ' + short(r.to) + ', ' + new Date(r.to).getUTCFullYear();
}

function generatedOn(period: string) {
  const r = periodRange(period);
  const t = r.to + DAY;
  if (t > Date.UTC(2026, 11, 4)) return 'Dec 4, 2026, 6:00 am';
  return short(t) + ', ' + new Date(t).getUTCFullYear() + ', 6:00 am';
}

/** One brand's report for a month ("2026-11") or an ISO week ("2026-W47"): KPIs, a daily chart, top creators,
    placements and the month's statements by status, white-labelled for the PDF. Returns stand-in data. */
export async function getBrandReport(brandId: string, period: string): Promise<BrandReport> {
  const p = normalise(period);
  const range = periodRange(p);
  const b = await brandFor(brandId);
  const day = await haverlyDays();
  const m = await getMonthlyReport('haverly-skin');
  const overview = await getBrandOverview(b.id);

  const series: BrandReport['series'] = [];
  let clicks = 0;
  let rawFinal = 0;
  let rawSettling = 0;
  for (let t = range.from; t <= range.to; t += DAY) {
    const v = day(t);
    const sales = v ? v.sales * b.ratio : 0;
    clicks += v ? v.clicks * b.ratio : 0;
    const final = t <= LAST_FINAL;
    if (final) rawFinal += sales;
    else rawSettling += sales;
    series.push({ label: short(t), final: v && final ? round2(sales) : 0, settling: v && !final ? round2(sales) : 0 });
  }
  const salesFinal = round2(rawFinal);
  const salesSettling = round2(rawSettling);
  const total = salesFinal + salesSettling;

  /* commission comes from the statement month (the month holding the week's Thursday) */
  const sMonth = range.kind === 'Monthly' ? p : ym(range.from + 3 * DAY);
  const rows = await statementRows(b.name, sMonth);
  const monthCommission = rows.reduce((a, r) => a + r.commission, 0);
  const mRange = periodRange(sMonth);
  let monthSales = 0;
  for (let t = mRange.from; t <= mRange.to; t += DAY) monthSales += (day(t)?.sales ?? 0) * b.ratio;
  const share = monthSales ? total / monthSales : 0;
  const commission = round2(monthCommission * share);

  /* top creators: November's email figures where it names them, the rest at the same sales per commission dollar */
  const known = m.top.map((c) => ({ ...c, commission: rows.find((r) => r.creator === c.name)?.commission ?? 0 }));
  const perDollar = known.reduce((a, c) => a + c.sales, 0) / (known.reduce((a, c) => a + c.commission, 0) || 1);
  const creators = rows
    .map((r) => {
      const named = sMonth === '2026-11' && b.name === m.brand ? m.top.find((c) => c.name === r.creator) : undefined;
      const sales = (named ? named.sales : r.commission * perDollar) * share;
      return { name: r.creator, sales: round2(sales), commission: round2(r.commission * share), clicks: 0 };
    })
    .sort((x, y) => y.sales - x.sales)
    .slice(0, 5)
    .map((c) => ({ ...c, clicks: Math.round((clicks * c.sales) / (total || 1)) }));

  const sumF = m.places.reduce((a, x) => a + x.sales, 0);
  const sumS = m.places.reduce((a, x) => a + x.settling, 0);
  const sumC = m.places.reduce((a, x) => a + x.clicks, 0);
  const places = m.places.map((x) => {
    const sales = round2((salesFinal * x.sales) / sumF);
    const settling = round2((salesSettling * x.settling) / sumS);
    return {
      placement: x.placement,
      name: PLACE_NAMES[x.placement],
      clicks: Math.round((clicks * x.clicks) / sumC),
      sales,
      settling,
      commission: round2((commission * (sales + settling)) / (total || 1)),
    };
  });

  const states: StatementState[] = ['Settling', 'Approved', 'Locked', 'Paid'];
  const sRows = states
    .map((status) => {
      const of = rows.filter((r) => r.status === status);
      return { status, count: of.length, total: round2(of.reduce((a, r) => a + r.total, 0)) };
    })
    .filter((r) => r.count > 0);

  const lastFinal = short(LAST_FINAL);
  const firstSettling = short(LAST_FINAL + DAY);
  const statusNote =
    range.to <= LAST_FINAL
      ? 'Final. Every sale in this period has settled.'
      : range.from > LAST_FINAL
        ? range.to > LAST_DAY
          ? 'In progress: figures through ' + short(LAST_DAY) + ', all still settling.'
          : 'Every sale in this period is still settling; each day turns final 14 days after it.'
        : 'Final through ' + lastFinal + '; sales from ' + firstSettling + ' are still settling.';

  const activeShare = range.kind === 'Monthly' ? 0.74 : 0.55;
  const creatorsOnBrand = b.name === m.brand ? overview.creatorCount : b.creators;

  return {
    brandId: b.id,
    brand: b.name,
    period: p,
    kind: range.kind,
    label: periodLabel(p),
    statusNote,
    kpis: {
      salesFinal,
      salesSettling,
      clicks: Math.round(clicks),
      commission,
      activeCreators: Math.round(creatorsOnBrand * activeShare * (total ? 1 : 0)),
    },
    series,
    creators,
    places,
    statements: {
      month: periodLabel(sMonth),
      rows: sRows,
      count: rows.length,
      total: round2(rows.reduce((a, r) => a + r.total, 0)),
    },
    generated: generatedOn(p),
  };
}

/** Sent, generating and failed report emails, newest first, for one brand or (admin) every brand with reports
    on. Returns stand-in data. */
export async function listReportHistory(brandId: string | 'all'): Promise<ReportHistoryRow[]> {
  const settings = await listReportSettings();
  const recipients = await listReportRecipients('haverly-skin');
  const out: (ReportHistoryRow & { at: number })[] = [];
  const brands = settings.rows.filter((r) => r[1] === 'On' || r[2] === 'On');
  for (const r of brands) {
    const id = slugOf(r[0]);
    if (brandId !== 'all' && id !== brandId) continue;
    /* Haverly Skin's count comes from its recipient list, so it matches the brand's Reports page */
    const sentTo = r[0] === 'Haverly Skin' ? recipients.rows.length + ' recipients' : r[3];
    const deep = brandId !== 'all';
    const haverly = r[0] === 'Haverly Skin';
    if (r[1] === 'On') {
      const weeks = deep ? [49, 48, 47, 46, 45, 44, 43, 42, 41] : haverly ? [49, 48, 47, 46] : [48];
      for (const w of weeks) {
        const period = '2026-W' + w;
        const from = weekStart(2026, w);
        const current = w === 49;
        const failed = r[0] === 'Haverly Skin' && w === 46;
        out.push({
          brand: r[0],
          brandId: id,
          period,
          label: periodLabel(period),
          kind: 'Weekly',
          generated: current ? 'Sends Dec 7, 6:00 am' : short(from + 7 * DAY) + ', 6:00 am',
          sentTo,
          status: current ? 'Generating' : failed ? 'Failed' : 'Sent',
          note: failed ? 'Bounced at ravi@haverlyskin.example (mailbox full); the other 2 were delivered' : undefined,
          at: from + 7 * DAY,
        });
      }
    }
    if (r[2] === 'On') {
      const months = deep
        ? ['2026-11', '2026-10', '2026-09', '2026-08']
        : haverly
          ? ['2026-11', '2026-10']
          : ['2026-11'];
      for (const mo of months) {
        const range = periodRange(mo);
        out.push({
          brand: r[0],
          brandId: id,
          period: mo,
          label: periodLabel(mo),
          kind: 'Monthly',
          generated: short(range.to + DAY) + ', 6:00 am',
          sentTo,
          status: 'Sent',
          at: range.to + DAY + 1,
        });
      }
    }
  }
  return out.sort((a, b) => b.at - a.at || a.brand.localeCompare(b.brand)).map(({ at: _at, ...row }) => row);
}
