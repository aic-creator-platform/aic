/* AIC Creator Platform: the fallback until AIC's Amazon Ads API access is approved. A brand makes Attribution tags by
   hand in the Amazon Ads console and downloads them as CSV; an admin imports that file and assigns each tag to a
   campaign, a creator and a placement (links with source 'imported', used exactly as Amazon made them). Later the
   admin uploads the console's performance report (saved as CSV) and its rows become the daily figures of those
   links.

   Both files are checked strictly before anything is saved: size (under the server action body limit), row count,
   a header naming the columns we need (common console names are accepted, see TAG_COLUMNS and REPORT_COLUMNS),
   CSV syntax, dates (real, not in the future, within Amazon's 13 months), whole non-negative counts, money, text
   without control characters, and no repeated tag or day. One bad line refuses the whole file, with the first
   problems listed by line number.

   Keys: an imported link is keyed by the file's Campaign, Ad group and (when present) Creative values, stored in
   aa_campaignid, aa_adgroupid and aa_creativeid ('console' when there's no Creative column). The report's rows are
   matched by the same values, so the two files must name campaigns and ad groups the same way. */
import 'server-only';
import { and, eq, inArray, isNull, notInArray, sql } from 'drizzle-orm';
import {
  brands,
  campaignCreators,
  campaigns,
  linkDailyMetrics,
  PLACEMENTS,
  syncRuns,
  trackingLinks,
  unmatchedDailyMetrics,
} from '@/db/schema';
import { audit } from '../audit';
import { db } from '../db';
import { queueStatementRecompute } from '../money/jobs';
import type { Viewer } from '../viewer';
import { ActionError } from '../viewer';
import { addDays, type Placement, type Region } from './client';
import { violatedUnique } from './pg';
import { tagKey } from './sync';
import { parseTagUrl, TagError } from './tags';

/** under Next's 1 MB server action body limit, with room for the other fields */
export const CSV_MAX_BYTES = 900_000;
export const CSV_MAX_ROWS = 10_000;
const MAX_FIELD = 2000;
const MAX_COLUMNS = 80;
const MAX_PROBLEMS = 20;
export const CONSOLE_CREATIVE = 'console';

export class CsvImportError extends Error {
  readonly problems: string[];
  constructor(problems: string[]) {
    super(problems[0] ?? 'The file could not be read.');
    this.name = 'CsvImportError';
    this.problems = problems.slice(0, MAX_PROBLEMS);
  }
}

/* ---- CSV syntax (RFC 4180: commas, "quoted" fields, "" for a quote inside one, CRLF or LF) ---- */

export function parseCsv(text: string): string[][] {
  if (typeof text !== 'string' || !text.trim()) throw new CsvImportError(['The file is empty.']);
  if (Buffer.byteLength(text, 'utf8') > CSV_MAX_BYTES) {
    throw new CsvImportError([
      `The file is larger than ${Math.floor(CSV_MAX_BYTES / 1000)} KB. Split it and import each part.`,
    ]);
  }
  if (text.includes('\u0000')) throw new CsvImportError(['The file is not a text CSV file.']);
  const s = text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let quoted = false;
  let wasQuoted = false;
  let line = 1;
  const endField = () => {
    if (field.length > MAX_FIELD)
      throw new CsvImportError([`Line ${line}: a cell is longer than ${MAX_FIELD} characters.`]);
    row.push(field);
    field = '';
    wasQuoted = false;
    if (row.length > MAX_COLUMNS) throw new CsvImportError([`Line ${line}: more than ${MAX_COLUMNS} columns.`]);
  };
  const endRow = () => {
    endField();
    if (row.some((c) => c.trim() !== '')) rows.push(row);
    if (rows.length > CSV_MAX_ROWS + 1) {
      throw new CsvImportError([`The file has more than ${CSV_MAX_ROWS} rows. Split it and import each part.`]);
    }
    row = [];
  };
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (quoted) {
      if (c === '"') {
        if (s[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          quoted = false;
          wasQuoted = true;
        }
      } else {
        if (c === '\n') line++;
        field += c;
      }
      continue;
    }
    if (c === ',') endField();
    else if (c === '\r' || c === '\n') {
      if (c === '\r' && s[i + 1] === '\n') i++;
      endRow();
      line++;
    } else if (c === '"') {
      if (field !== '' || wasQuoted) throw new CsvImportError([`Line ${line}: a quote mark in the middle of a cell.`]);
      quoted = true;
    } else {
      if (wasQuoted) throw new CsvImportError([`Line ${line}: text after a closing quote mark.`]);
      field += c;
    }
  }
  if (quoted) throw new CsvImportError([`Line ${line}: a quote mark is never closed.`]);
  if (field !== '' || row.length) endRow();
  if (rows.length < 2) throw new CsvImportError(['The file has a header but no rows.']);
  return rows;
}

/* ---- headers ---- */

const norm = (h: string) => h.toLowerCase().replace(/[^a-z0-9]/g, '');

type ColumnSpec = Record<string, { names: string[]; label: string; required: boolean }>;

export const TAG_COLUMNS = {
  url: {
    names: [
      'attributiontag',
      'tag',
      'tagurl',
      'clickthroughurl',
      'clickurl',
      'url',
      'trackingurl',
      'attributionurl',
      'landingpageurlwithtag',
    ],
    label: 'Attribution tag (the tag URL)',
    required: true,
  },
  campaign: { names: ['campaign', 'campaignname', 'campaignid'], label: 'Campaign', required: true },
  adGroup: { names: ['adgroup', 'adgroupname', 'adgroupid'], label: 'Ad group', required: true },
  creative: { names: ['creative', 'creativename', 'creativeid'], label: 'Creative', required: false },
  publisher: { names: ['publisher', 'publishername'], label: 'Publisher', required: false },
} satisfies ColumnSpec;

export const REPORT_COLUMNS = {
  date: { names: ['date', 'day'], label: 'Date', required: true },
  campaign: TAG_COLUMNS.campaign,
  adGroup: TAG_COLUMNS.adGroup,
  creative: TAG_COLUMNS.creative,
  clicks: { names: ['clickthroughs', 'clicks'], label: 'Click-throughs', required: true },
  detailPageViews: {
    names: ['detailpageviews', 'dpv', 'attributeddetailpageviewsclicks14d'],
    label: 'Detail page views',
    required: false,
  },
  addToCarts: {
    names: ['addtocarts', 'addtocart', 'atc', 'attributedaddtocartclicks14d'],
    label: 'Add to carts',
    required: false,
  },
  purchases: { names: ['purchases', 'attributedpurchases14d'], label: 'Purchases', required: true },
  unitsSold: { names: ['unitssold', 'unitssold14d'], label: 'Units sold', required: false },
  sales: { names: ['sales', 'productsales', 'attributedsales14d'], label: 'Sales', required: true },
  totalDetailPageViews: {
    names: ['totaldetailpageviews', 'attributedtotaldetailpageviewsclicks14d'],
    label: 'Total detail page views',
    required: false,
  },
  totalAddToCarts: {
    names: ['totaladdtocarts', 'totaladdtocart', 'attributedtotaladdtocartclicks14d'],
    label: 'Total add to carts',
    required: false,
  },
  totalPurchases: {
    names: ['totalpurchases', 'attributedtotalpurchases14d'],
    label: 'Total purchases',
    required: false,
  },
  totalUnitsSold: { names: ['totalunitssold', 'totalunitssold14d'], label: 'Total units sold', required: false },
  totalSales: {
    names: ['totalsales', 'totalproductsales', 'totalattributedsales14d'],
    label: 'Total sales',
    required: false,
  },
} satisfies ColumnSpec;

function mapHeader<S extends ColumnSpec>(header: string[], spec: S): { [K in keyof S]?: number } {
  const out: Record<string, number> = {};
  const problems: string[] = [];
  for (const [key, col] of Object.entries(spec)) {
    const hits = header.map((h, i) => (col.names.includes(norm(h)) ? i : -1)).filter((i) => i >= 0);
    if (hits.length > 1) problems.push(`The header has more than one ${col.label} column.`);
    else if (hits.length === 1) out[key] = hits[0];
    else if (col.required) problems.push(`The header has no ${col.label} column.`);
  }
  if (problems.length) throw new CsvImportError(problems);
  return out as { [K in keyof S]?: number };
}

/* ---- cells ---- */

function textCell(v: string | undefined, label: string, line: number, problems: string[]): string {
  const t = (v ?? '').trim();
  if (!t) problems.push(`Line ${line}: ${label} is empty.`);
  else if (t.length > 255) problems.push(`Line ${line}: ${label} is longer than 255 characters.`);
  else if (/[\u0000-\u001f\u007f]/.test(t)) problems.push(`Line ${line}: ${label} has a control character.`);
  return t;
}

/** a Campaign, Ad group or Creative value: it becomes part of a tag key joined with "/", so "/" is refused */
function keyCell(v: string | undefined, label: string, line: number, problems: string[]): string {
  const before = problems.length;
  const t = textCell(v, label, line, problems);
  if (problems.length === before && t.includes('/')) problems.push(`Line ${line}: ${label} can't contain /.`);
  return t;
}

const EMPTY = new Set(['', '-', '—', '–']);

/** a whole count: "1,234" or "1234"; empty or a dash is zero */
export function parseCount(v: string | undefined): number | null {
  const t = (v ?? '').trim();
  if (EMPTY.has(t)) return 0;
  if (!/^(\d{1,3}(,\d{3})+|\d{1,10})$/.test(t)) return null;
  const n = Number(t.replace(/,/g, ''));
  return n <= 2_000_000_000 ? n : null;
}

/** money as cents: "$1,234.50", "1234.5", "£12", "EUR 12.00"; empty or a dash is zero */
export function parseMoneyCents(v: string | undefined): number | null {
  let t = (v ?? '').trim();
  if (EMPTY.has(t)) return 0;
  t = t.replace(/^(?:[$£€¥]|USD|CAD|MXN|GBP|EUR|JPY|AUD)\s?/i, '');
  const m = /^(\d{1,3}(?:,\d{3})+|\d{1,12})(?:\.(\d{1,2}))?$/.exec(t);
  if (!m) return null;
  const cents = Number(m[1].replace(/,/g, '')) * 100 + Number(((m[2] ?? '') + '00').slice(0, 2));
  return cents <= 100_000_000_000 ? cents : null;
}

/** "2026-12-07", "20261207", or a slashed date read the way the brand's region writes it (NA M/D/Y, else D/M/Y) */
export function parseDay(v: string | undefined, region: Region): string | null {
  const t = (v ?? '').trim();
  let y: number, m: number, d: number;
  let r: RegExpExecArray | null;
  if ((r = /^(\d{4})-(\d{2})-(\d{2})$/.exec(t)) || (r = /^(\d{4})(\d{2})(\d{2})$/.exec(t))) {
    [y, m, d] = [Number(r[1]), Number(r[2]), Number(r[3])];
  } else if ((r = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(t))) {
    const [a, b] = [Number(r[1]), Number(r[2])];
    [m, d] = region === 'na' ? [a, b] : [b, a];
    y = Number(r[3]);
  } else return null;
  const iso = `${String(y).padStart(4, '0')}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  const time = Date.parse(iso + 'T00:00:00Z');
  return Number.isNaN(time) || new Date(time).toISOString().slice(0, 10) !== iso ? null : iso;
}

/* ---- the tags file ---- */

export interface ParsedTag {
  line: number;
  campaign: string;
  adGroup: string;
  creative: string | null;
  publisher: string | null;
  url: string;
  landingUrl: string;
  /** the link's key */
  aaCampaignId: string;
  aaAdgroupId: string;
  aaCreativeId: string;
}

export function parseTagsCsv(text: string): ParsedTag[] {
  const rows = parseCsv(text);
  const cols = mapHeader(rows[0], TAG_COLUMNS);
  const problems: string[] = [];
  const out: ParsedTag[] = [];
  const byKey = new Map<string, ParsedTag>();
  const byUrl = new Map<string, ParsedTag>();
  for (let i = 1; i < rows.length && problems.length < MAX_PROBLEMS; i++) {
    const r = rows[i];
    const line = i + 1;
    const before = problems.length;
    const campaign = keyCell(r[cols.campaign!], 'Campaign', line, problems);
    const adGroup = keyCell(r[cols.adGroup!], 'Ad group', line, problems);
    const creativeRaw = cols.creative === undefined ? '' : (r[cols.creative] ?? '').trim();
    const creative = creativeRaw ? keyCell(creativeRaw, 'Creative', line, problems) : null;
    const publisherRaw = cols.publisher === undefined ? '' : (r[cols.publisher] ?? '').trim();
    const publisher = publisherRaw ? textCell(publisherRaw, 'Publisher', line, problems).slice(0, 120) : null;
    let parsed;
    try {
      parsed = parseTagUrl(r[cols.url!] ?? '');
    } catch (err) {
      if (!(err instanceof TagError)) throw err;
      problems.push(`Line ${line}: ${err.message}`);
    }
    if (problems.length > before || !parsed) continue;
    const tag: ParsedTag = {
      line,
      campaign,
      adGroup,
      creative,
      publisher,
      url: parsed.url,
      landingUrl: parsed.landingUrl,
      aaCampaignId: campaign,
      aaAdgroupId: adGroup,
      aaCreativeId: creative ?? CONSOLE_CREATIVE,
    };
    const key = tagKey(tag.aaCampaignId, tag.aaAdgroupId, tag.aaCreativeId);
    const sameKey = byKey.get(key);
    if (sameKey) {
      problems.push(
        sameKey.url === tag.url
          ? `Line ${line} repeats line ${sameKey.line}.`
          : `Line ${line}: the same campaign and ad group as line ${sameKey.line} with another tag URL (Amazon allows one landing page per tag).`,
      );
      continue;
    }
    const sameUrl = byUrl.get(tag.url);
    if (sameUrl) {
      problems.push(`Line ${line}: the same tag URL as line ${sameUrl.line}, under another campaign or ad group.`);
      continue;
    }
    byKey.set(key, tag);
    byUrl.set(tag.url, tag);
    out.push(tag);
  }
  if (problems.length) throw new CsvImportError(problems);
  return out;
}

/* ---- the report file ---- */

export interface ParsedReportRow {
  line: number;
  day: string;
  campaign: string;
  adGroup: string;
  creative: string | null;
  clicks: number;
  detailPageViews: number;
  addToCarts: number;
  purchases: number;
  unitsSold: number;
  salesCents: number;
  totalDetailPageViews: number;
  totalAddToCarts: number;
  totalPurchases: number;
  totalUnitsSold: number;
  totalSalesCents: number;
}

export function parseReportCsv(text: string, opts: { region: Region; today: string }): ParsedReportRow[] {
  const rows = parseCsv(text);
  const cols = mapHeader(rows[0], REPORT_COLUMNS);
  const oldest = addDays(opts.today, -400);
  const problems: string[] = [];
  const out: ParsedReportRow[] = [];
  const seen = new Map<string, number>();
  for (let i = 1; i < rows.length && problems.length < MAX_PROBLEMS; i++) {
    const r = rows[i];
    const line = i + 1;
    const before = problems.length;
    const cell = (k: keyof typeof REPORT_COLUMNS) => (cols[k] === undefined ? undefined : r[cols[k]!]);
    const day = parseDay(cell('date'), opts.region);
    if (!day) problems.push(`Line ${line}: the date "${(cell('date') ?? '').slice(0, 20)}" isn't a real date.`);
    else if (day > opts.today) problems.push(`Line ${line}: the date ${day} is in the future.`);
    else if (day < oldest) problems.push(`Line ${line}: the date ${day} is older than Amazon's 13 months of reports.`);
    const campaign = keyCell(cell('campaign'), 'Campaign', line, problems);
    const adGroup = keyCell(cell('adGroup'), 'Ad group', line, problems);
    const creativeRaw = (cell('creative') ?? '').trim();
    const creative = creativeRaw ? keyCell(creativeRaw, 'Creative', line, problems) : null;
    const count = (k: keyof typeof REPORT_COLUMNS, label: string, fallback?: number): number => {
      if (cols[k] === undefined) return fallback ?? 0;
      const n = parseCount(cell(k));
      if (n === null) problems.push(`Line ${line}: ${label} must be a whole number of 0 or more.`);
      return n ?? 0;
    };
    const money = (k: keyof typeof REPORT_COLUMNS, label: string, fallback?: number): number => {
      if (cols[k] === undefined) return fallback ?? 0;
      const n = parseMoneyCents(cell(k));
      if (n === null) problems.push(`Line ${line}: ${label} must be an amount like 1234.56.`);
      return n ?? 0;
    };
    const m = {
      clicks: count('clicks', 'Click-throughs'),
      detailPageViews: count('detailPageViews', 'Detail page views'),
      addToCarts: count('addToCarts', 'Add to carts'),
      purchases: count('purchases', 'Purchases'),
      unitsSold: count('unitsSold', 'Units sold'),
      salesCents: money('sales', 'Sales'),
    };
    // without "total" columns the promoted figures are the best known totals (total = promoted + brand halo)
    const totals = {
      totalDetailPageViews: count('totalDetailPageViews', 'Total detail page views', m.detailPageViews),
      totalAddToCarts: count('totalAddToCarts', 'Total add to carts', m.addToCarts),
      totalPurchases: count('totalPurchases', 'Total purchases', m.purchases),
      totalUnitsSold: count('totalUnitsSold', 'Total units sold', m.unitsSold),
      totalSalesCents: money('totalSales', 'Total sales', m.salesCents),
    };
    if (problems.length > before || !day) continue;
    const key = [day, campaign, adGroup, creative ?? ''].join('\u0001');
    const prev = seen.get(key);
    if (prev) {
      problems.push(`Line ${line}: the same day, campaign and ad group as line ${prev}.`);
      continue;
    }
    seen.set(key, line);
    out.push({ line, day, campaign, adGroup, creative, ...m, ...totals });
  }
  if (problems.length) throw new CsvImportError(problems);
  return out;
}

/* ---- saving ---- */

type Actor = Pick<Viewer, 'userId' | 'role'>;

export interface TagAssignment {
  line: number;
  campaignId: string;
  creatorId: string;
  placement: Placement;
}

export interface TagPreviewRow {
  line: number;
  campaign: string;
  adGroup: string;
  creative: string | null;
  publisher: string | null;
  url: string;
  landingUrl: string;
  /** already imported for this brand */
  existing: boolean;
}

async function brandRegion(brandId: string): Promise<Region> {
  const [b] = await db()
    .select({ region: brands.region, archivedAt: brands.archivedAt })
    .from(brands)
    .where(eq(brands.id, brandId))
    .limit(1);
  if (!b || b.archivedAt) throw new ActionError('That brand no longer exists.', 'not-found');
  return b.region;
}

export async function previewTags(brandId: string, text: string): Promise<TagPreviewRow[]> {
  await brandRegion(brandId);
  const tags = parseTagsCsv(text);
  const existing = new Set(
    (
      await db()
        .select({ a: trackingLinks.aaCampaignId, b: trackingLinks.aaAdgroupId, c: trackingLinks.aaCreativeId })
        .from(trackingLinks)
        .where(eq(trackingLinks.brandId, brandId))
    ).map((l) => tagKey(l.a, l.b, l.c)),
  );
  return tags.map((t) => ({
    line: t.line,
    campaign: t.campaign,
    adGroup: t.adGroup,
    creative: t.creative,
    publisher: t.publisher,
    url: t.url,
    landingUrl: t.landingUrl,
    existing: existing.has(tagKey(t.aaCampaignId, t.aaAdgroupId, t.aaCreativeId)),
  }));
}

export async function importTags(
  actor: Actor,
  brandId: string,
  text: string,
  assignments: TagAssignment[],
  opts: { ip?: string | null } = {},
): Promise<{ created: number; skipped: number }> {
  await brandRegion(brandId);
  const tags = parseTagsCsv(text);
  const byLine = new Map(tags.map((t) => [t.line, t]));
  if (!assignments.length) throw new ActionError('Assign at least one tag to a campaign, creator and placement.');
  const lines = new Set<number>();
  const slots = new Set<string>();
  for (const a of assignments) {
    if (!byLine.has(a.line)) throw new ActionError(`Line ${a.line} isn't a tag in this file.`);
    if (lines.has(a.line)) throw new ActionError(`Line ${a.line} is assigned twice.`);
    if (!(PLACEMENTS as readonly string[]).includes(a.placement))
      throw new ActionError(`Line ${a.line}: choose a placement.`);
    const slot = a.campaignId + '|' + a.creatorId + '|' + a.placement;
    if (slots.has(slot))
      throw new ActionError(`Line ${a.line}: that creator already gets a tag for this placement in this file.`);
    lines.add(a.line);
    slots.add(slot);
  }
  const campaignIds = [...new Set(assignments.map((a) => a.campaignId))];
  const own = await db()
    .select({ id: campaigns.id })
    .from(campaigns)
    .where(and(inArray(campaigns.id, campaignIds), eq(campaigns.brandId, brandId)));
  if (own.length !== campaignIds.length)
    throw new ActionError('A chosen campaign doesn’t belong to this brand.', 'forbidden');
  const enrolled = await db()
    .select({ campaignId: campaignCreators.campaignId, creatorId: campaignCreators.creatorId })
    .from(campaignCreators)
    .where(
      and(
        inArray(campaignCreators.campaignId, campaignIds),
        inArray(campaignCreators.creatorId, [...new Set(assignments.map((a) => a.creatorId))]),
        notInArray(campaignCreators.status, ['declined', 'removed']),
      ),
    );
  const onCampaign = new Set(enrolled.map((e) => e.campaignId + '|' + e.creatorId));
  for (const a of assignments) {
    if (!onCampaign.has(a.campaignId + '|' + a.creatorId)) {
      throw new ActionError(`Line ${a.line}: that creator isn’t on the chosen campaign.`);
    }
  }

  // one live link per creator, placement and campaign: a slot already holding another tag is refused by line
  const live = await db()
    .select({
      campaignId: trackingLinks.campaignId,
      creatorId: trackingLinks.creatorId,
      placement: trackingLinks.placement,
      a: trackingLinks.aaCampaignId,
      b: trackingLinks.aaAdgroupId,
      c: trackingLinks.aaCreativeId,
    })
    .from(trackingLinks)
    .where(and(inArray(trackingLinks.campaignId, campaignIds), isNull(trackingLinks.endedAt)));
  const slotTaken = (line: number) =>
    new ActionError(
      `Line ${line}: that creator already has a live link for this placement on this campaign. End it before importing another.`,
      'conflict',
    );
  for (const a of assignments) {
    const t = byLine.get(a.line)!;
    const held = live.find(
      (l) => l.campaignId === a.campaignId && l.creatorId === a.creatorId && l.placement === a.placement,
    );
    if (held && !(held.a === t.aaCampaignId && held.b === t.aaAdgroupId && held.c === t.aaCreativeId)) {
      throw slotTaken(a.line);
    }
  }

  let current = 0;
  try {
    return await db().transaction(async (tx) => {
      let created = 0;
      for (const a of assignments) {
        current = a.line;
        const t = byLine.get(a.line)!;
        const [link] = await tx
          .insert(trackingLinks)
          .values({
            brandId,
            campaignId: a.campaignId,
            creatorId: a.creatorId,
            placement: a.placement,
            url: t.url,
            aaCampaignId: t.aaCampaignId,
            aaAdgroupId: t.aaAdgroupId,
            aaCreativeId: t.aaCreativeId,
            publisherId: null,
            source: 'imported',
          })
          .onConflictDoNothing({
            target: [
              trackingLinks.brandId,
              trackingLinks.aaCampaignId,
              trackingLinks.aaAdgroupId,
              trackingLinks.aaCreativeId,
            ],
          })
          .returning({ id: trackingLinks.id });
        if (!link) continue;
        created++;
        await audit(
          tx,
          actor,
          {
            action: 'tracking_link.import',
            entityType: 'tracking_link',
            entityId: link.id,
            brandId,
            after: {
              campaignId: a.campaignId,
              creatorId: a.creatorId,
              placement: a.placement,
              source: 'imported',
              line: a.line,
            },
          },
          opts.ip,
        );
      }
      return { created, skipped: assignments.length - created };
    });
  } catch (err) {
    // a live link that appeared in the slot after the check above
    if (violatedUnique(err) === 'tracking_links_slot_uq') throw slotTaken(current);
    throw err;
  }
}

export interface ReportImportResult {
  rows: number;
  matched: number;
  unmatched: number;
  from: string;
  to: string;
}

export async function importReport(
  actor: Actor,
  brandId: string,
  text: string,
  opts: { commit: boolean; ip?: string | null; now?: Date },
): Promise<ReportImportResult> {
  const region = await brandRegion(brandId);
  const now = opts.now ?? new Date();
  const rows = parseReportCsv(text, { region, today: now.toISOString().slice(0, 10) });

  const links = await db()
    .select({
      id: trackingLinks.id,
      a: trackingLinks.aaCampaignId,
      b: trackingLinks.aaAdgroupId,
      c: trackingLinks.aaCreativeId,
    })
    .from(trackingLinks)
    .where(and(eq(trackingLinks.brandId, brandId), eq(trackingLinks.source, 'imported')));
  const exact = new Map(links.map((l) => [tagKey(l.a, l.b, l.c), l.id]));
  const byGroup = new Map<string, string[]>();
  for (const l of links) byGroup.set(l.a + '\u0001' + l.b, [...(byGroup.get(l.a + '\u0001' + l.b) ?? []), l.id]);

  const problems: string[] = [];
  const matched: { linkId: string; row: ParsedReportRow }[] = [];
  const unmatched: ParsedReportRow[] = [];
  const perLinkDay = new Map<string, number>();
  for (const r of rows) {
    let linkId: string | undefined;
    if (r.creative) linkId = exact.get(tagKey(r.campaign, r.adGroup, r.creative));
    else {
      const ids = byGroup.get(r.campaign + '\u0001' + r.adGroup) ?? [];
      if (ids.length > 1) {
        problems.push(
          `Line ${r.line}: several imported links share this campaign and ad group; add a Creative column.`,
        );
        continue;
      }
      linkId = ids[0];
    }
    if (!linkId) {
      unmatched.push(r);
      continue;
    }
    const k = linkId + '|' + r.day;
    const prev = perLinkDay.get(k);
    if (prev) {
      problems.push(`Line ${r.line}: the same link and day as line ${prev}.`);
      continue;
    }
    perLinkDay.set(k, r.line);
    matched.push({ linkId, row: r });
  }
  if (problems.length) throw new CsvImportError(problems);

  const days = rows.map((r) => r.day).sort();
  const result = {
    rows: rows.length,
    matched: matched.length,
    unmatched: unmatched.length,
    from: days[0],
    to: days[days.length - 1],
  };
  if (!opts.commit) return result;

  await db().transaction(async (tx) => {
    // lifetime clicks per link, to flag masked rows (Amazon shows zeros for tags under 10 lifetime clicks)
    const ids = [...new Set(matched.map((m) => m.linkId))];
    const fileDays = new Set(matched.map((m) => m.linkId + '|' + m.row.day));
    const lifetime = new Map<string, number>();
    if (ids.length) {
      const prior = await tx
        .select({ linkId: linkDailyMetrics.linkId, day: linkDailyMetrics.day, clicks: linkDailyMetrics.clicks })
        .from(linkDailyMetrics)
        .where(inArray(linkDailyMetrics.linkId, ids));
      for (const p of prior) {
        if (!fileDays.has(p.linkId + '|' + p.day)) lifetime.set(p.linkId, (lifetime.get(p.linkId) ?? 0) + p.clicks);
      }
    }
    for (const m of matched) lifetime.set(m.linkId, (lifetime.get(m.linkId) ?? 0) + m.row.clicks);
    const stamp = new Date();
    const values = matched.map(({ linkId, row: r }) => {
      const zero =
        r.clicks === 0 &&
        r.detailPageViews === 0 &&
        r.addToCarts === 0 &&
        r.purchases === 0 &&
        r.unitsSold === 0 &&
        r.salesCents === 0 &&
        r.totalSalesCents === 0;
      return {
        linkId,
        day: r.day,
        clicks: r.clicks,
        detailPageViews: r.detailPageViews,
        addToCarts: r.addToCarts,
        purchases: r.purchases,
        unitsSold: r.unitsSold,
        salesCents: r.salesCents,
        totalDetailPageViews: r.totalDetailPageViews,
        totalAddToCarts: r.totalAddToCarts,
        totalPurchases: r.totalPurchases,
        totalUnitsSold: r.totalUnitsSold,
        totalSalesCents: r.totalSalesCents,
        masked: zero && (lifetime.get(linkId) ?? 0) < 10,
        syncedAt: stamp,
      };
    });
    const excluded = (c: string) => sql.raw('excluded.' + c);
    for (let i = 0; i < values.length; i += 1000) {
      await tx
        .insert(linkDailyMetrics)
        .values(values.slice(i, i + 1000))
        .onConflictDoUpdate({
          target: [linkDailyMetrics.linkId, linkDailyMetrics.day],
          set: {
            clicks: excluded('clicks'),
            detailPageViews: excluded('detail_page_views'),
            addToCarts: excluded('add_to_carts'),
            purchases: excluded('purchases'),
            unitsSold: excluded('units_sold'),
            salesCents: excluded('sales_cents'),
            totalDetailPageViews: excluded('total_detail_page_views'),
            totalAddToCarts: excluded('total_add_to_carts'),
            totalPurchases: excluded('total_purchases'),
            totalUnitsSold: excluded('total_units_sold'),
            totalSalesCents: excluded('total_sales_cents'),
            masked: excluded('masked'),
            syncedAt: excluded('synced_at'),
          },
        });
    }
    const loose = unmatched.map((r) => ({
      brandId,
      day: r.day,
      tagKey: tagKey(r.campaign, r.adGroup, r.creative ?? CONSOLE_CREATIVE).slice(0, 800),
      // the sync rewrites only its own ('api') unmatched rows, so these stay until the next import
      source: 'imported' as const,
      clicks: r.clicks,
      purchases: r.purchases,
      salesCents: r.salesCents,
      syncedAt: stamp,
    }));
    for (let i = 0; i < loose.length; i += 1000) {
      await tx
        .insert(unmatchedDailyMetrics)
        .values(loose.slice(i, i + 1000))
        .onConflictDoUpdate({
          target: [
            unmatchedDailyMetrics.brandId,
            unmatchedDailyMetrics.day,
            unmatchedDailyMetrics.tagKey,
            unmatchedDailyMetrics.source,
          ],
          set: {
            clicks: excluded('clicks'),
            purchases: excluded('purchases'),
            salesCents: excluded('sales_cents'),
            syncedAt: excluded('synced_at'),
          },
        });
    }
    const [run] = await tx
      .insert(syncRuns)
      .values({
        brandId,
        kind: 'csv-import',
        status: 'ok',
        trigger: 'upload',
        rowsIn: rows.length,
        startedAt: now,
        finishedAt: stamp,
      })
      .returning({ id: syncRuns.id });
    if (matched.length) {
      const changed = matched.map((m) => m.row.day).sort();
      await queueStatementRecompute({
        brandId,
        from: changed[0],
        to: changed[changed.length - 1],
        runId: run.id,
        tx,
        now,
      });
    }
    await audit(
      tx,
      actor,
      { action: 'amazon.csv_import', entityType: 'brand', entityId: brandId, brandId, after: { ...result } },
      opts.ip,
    );
  });
  return result;
}
