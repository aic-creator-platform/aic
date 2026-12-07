/* The CSV fallback (lib/server/amazon/csv-import.ts): strict parsing of the console's tag and report files, with
   malformed input refused by line, then tags assigned to creators and report rows saved onto imported links. */
import { and, eq, like } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import * as s from '@/db/schema';
import {
  CSV_MAX_BYTES,
  CSV_MAX_ROWS,
  CsvImportError,
  importReport,
  importTags,
  parseCsv,
  parseDay,
  parseMoneyCents,
  parseReportCsv,
  parseTagsCsv,
  previewTags,
} from '@/lib/server/amazon/csv-import';
import { ActionError } from '@/lib/server/viewer';
import { hasDb, testDb, uid } from '../support/db';
import { closeAppDb, enrol, makeBrand, makeCampaign, makeCreator, makeLink, makeUser } from './fixtures';

const problems = (fn: () => unknown): string[] => {
  try {
    fn();
  } catch (e) {
    if (e instanceof CsvImportError) return e.problems;
    throw e;
  }
  throw new Error('expected the file to be refused');
};

const TAG = (n: number) =>
  `https://www.amazon.com/dp/B0TEST000${n}?maas=maas_adg_${n}ABCDEF_afap_abs&ref_=aa_maas&tag=maas`;
const TAGS = [
  'Campaign name,Ad group name,Publisher,Attribution tag',
  `Winter glow,Imani Brooks,Instagram,${TAG(1)}`,
  `Winter glow,"Brooks, Imani (bio)",Linktree,${TAG(2)}`,
].join('\r\n');

describe('parseCsv', () => {
  it('reads quotes, doubled quotes, newlines in quotes, CRLF, a BOM and blank lines', () => {
    expect(parseCsv('﻿a,b\r\n"x, y","say ""hi"""\n\n"multi\nline",2\n')).toEqual([
      ['a', 'b'],
      ['x, y', 'say "hi"'],
      ['multi\nline', '2'],
    ]);
  });
  it.each([
    ['an unclosed quote', 'a,b\n"x,1\n', /never closed/],
    ['a quote mid-cell', 'a,b\nx"y,1\n', /middle of a cell/],
    ['text after a closing quote', 'a,b\n"x"y,1\n', /after a closing quote/],
    ['a header only', 'a,b\n', /no rows/],
    ['nothing', '  \n ', /empty/],
    ['binary', 'a,b\n\u0000,1', /not a text CSV/],
  ])('refuses %s', (_l, text, re) => {
    expect(problems(() => parseCsv(text))[0]).toMatch(re);
  });
  it('refuses files over the size and row limits', () => {
    expect(problems(() => parseCsv('a\n' + 'x'.repeat(CSV_MAX_BYTES)))[0]).toMatch(/larger than/);
    expect(problems(() => parseCsv('a\n' + '1\n'.repeat(CSV_MAX_ROWS + 1)))[0]).toMatch(/more than 10000 rows/);
    expect(problems(() => parseCsv('a\n' + 'y'.repeat(2001) + '\n'))[0]).toMatch(/longer than 2000/);
  });
});

describe('parseTagsCsv', () => {
  it('reads the console’s tags, keyed by campaign and ad group', () => {
    const tags = parseTagsCsv(TAGS);
    expect(tags).toHaveLength(2);
    expect(tags[1]).toMatchObject({
      line: 3,
      campaign: 'Winter glow',
      adGroup: 'Brooks, Imani (bio)',
      publisher: 'Linktree',
      url: TAG(2),
      landingUrl: 'https://www.amazon.com/dp/B0TEST0002',
      aaCampaignId: 'Winter glow',
      aaAdgroupId: 'Brooks, Imani (bio)',
      aaCreativeId: 'console',
    });
  });
  it('accepts other header spellings', () => {
    expect(parseTagsCsv(`campaign,AD GROUP,click-through url\nA,B,${TAG(3)}`)).toHaveLength(1);
  });
  it('refuses a header without the columns it needs', () => {
    expect(problems(() => parseTagsCsv(`Campaign,Tag\nA,${TAG(1)}`))).toEqual(['The header has no Ad group column.']);
    expect(problems(() => parseTagsCsv(`Campaign,Ad group,Tag,URL\nA,B,${TAG(1)},${TAG(2)}`))[0]).toMatch(
      /more than one/,
    );
  });
  it('refuses bad tags, by line', () => {
    const p = problems(() =>
      parseTagsCsv(
        [
          'Campaign,Ad group,Tag',
          'A,B,https://evil.example/dp/B01?maas=x',
          'A,C,http://www.amazon.com/dp/B01?maas=x',
          'A,D,https://www.amazon.com/dp/B01?tag=affiliate-20',
          'A,E,https://www.amazon.com/dp/B01?maas=x&aa_adgroupid=a%2Fb',
          ',F,' + TAG(4),
          'A,"G\u0007",' + TAG(5),
        ].join('\n'),
      ),
    );
    expect(p).toEqual([
      'Line 2: The tag URL must land on an Amazon page.',
      'Line 3: The tag URL must start with https://',
      'Line 4: The URL is not an Amazon Attribution tag (it has no maas parameter).',
      "Line 5: The tag's aa_adgroupid can't contain % (Amazon refuses it, even escaped).",
      'Line 6: Campaign is empty.',
      'Line 7: Ad group has a control character.',
    ]);
  });
  it('refuses "/" in Campaign, Ad group and Creative (it separates the parts of a tag key)', () => {
    expect(
      problems(() =>
        parseTagsCsv(`Campaign,Ad group,Creative,Tag\nA/B,C,D,${TAG(1)}\nA,C/D,E,${TAG(2)}\nA,C,D/E,${TAG(3)}`),
      ),
    ).toEqual([
      "Line 2: Campaign can't contain /.",
      "Line 3: Ad group can't contain /.",
      "Line 4: Creative can't contain /.",
    ]);
    expect(
      problems(() =>
        parseReportCsv('Date,Campaign,Ad group,Clicks,Purchases,Sales\n2026-12-01,A/B,C,1,0,0', {
          region: 'na',
          today: '2026-12-07',
        }),
      ),
    ).toEqual(["Line 2: Campaign can't contain /."]);
  });

  it('refuses a repeated tag, one tag on two landing pages, and one URL under two ad groups', () => {
    expect(problems(() => parseTagsCsv(`Campaign,Ad group,Tag\nA,B,${TAG(1)}\nA,B,${TAG(1)}`))).toEqual([
      'Line 3 repeats line 2.',
    ]);
    expect(problems(() => parseTagsCsv(`Campaign,Ad group,Tag\nA,B,${TAG(1)}\nA,B,${TAG(2)}`))[0]).toMatch(
      /one landing page per tag/,
    );
    expect(problems(() => parseTagsCsv(`Campaign,Ad group,Tag\nA,B,${TAG(1)}\nA,C,${TAG(1)}`))[0]).toMatch(
      /same tag URL as line 2/,
    );
  });
});

describe('parseReportCsv', () => {
  const today = '2026-12-07';
  const HEAD = 'Date,Campaign,Ad group,Click-throughs,Detail page views,Purchases,Units sold,Sales';
  it('reads counts and money, and uses promoted figures as totals when the file has none', () => {
    const rows = parseReportCsv(`${HEAD}\n2026-12-01,A,B,"1,234",600,12,14,"$1,234.50"\n12/02/2026,A,B,-,,0,0,0`, {
      region: 'na',
      today,
    });
    expect(rows[0]).toMatchObject({
      day: '2026-12-01',
      clicks: 1234,
      detailPageViews: 600,
      purchases: 12,
      salesCents: 123450,
    });
    expect(rows[0]).toMatchObject({ totalPurchases: 12, totalUnitsSold: 14, totalSalesCents: 123450, addToCarts: 0 });
    expect(rows[1]).toMatchObject({ day: '2026-12-02', clicks: 0, detailPageViews: 0 });
  });
  it('reads slashed dates the way the brand’s region writes them', () => {
    expect(parseDay('03/04/2026', 'na')).toBe('2026-03-04');
    expect(parseDay('03/04/2026', 'eu')).toBe('2026-04-03');
    expect(parseDay('20261207', 'eu')).toBe('2026-12-07');
    expect(parseDay('2026-02-30', 'na')).toBeNull();
    expect(parseDay('13/13/2026', 'na')).toBeNull();
  });
  it('reads money strictly', () => {
    expect(parseMoneyCents('£12')).toBe(1200);
    expect(parseMoneyCents('EUR 12.5')).toBe(1250);
    expect(parseMoneyCents('1,234.56')).toBe(123456);
    for (const bad of ['12.345', '-5', '1.234,56', '12abc', '$$1', '1e5']) expect(parseMoneyCents(bad)).toBeNull();
  });
  it('refuses bad lines, by line', () => {
    const p = problems(() =>
      parseReportCsv(
        [
          HEAD,
          '2026-13-01,A,B,1,1,0,0,0',
          '2026-12-08,A,B,1,1,0,0,0',
          '2025-01-01,A,B,1,1,0,0,0',
          '2026-12-01,A,B,-3,1,0,0,0',
          '2026-12-01,A,C,1.5,1,0,0,0',
          '2026-12-01,A,D,1,1,0,0,12.345',
          '2026-12-01,A,E,=cmd(),1,0,0,0',
        ].join('\n'),
        { region: 'na', today },
      ),
    );
    expect(p).toEqual([
      'Line 2: the date "2026-13-01" isn\'t a real date.',
      'Line 3: the date 2026-12-08 is in the future.',
      "Line 4: the date 2025-01-01 is older than Amazon's 13 months of reports.",
      'Line 5: Click-throughs must be a whole number of 0 or more.',
      'Line 6: Click-throughs must be a whole number of 0 or more.',
      'Line 7: Sales must be an amount like 1234.56.',
      'Line 8: Click-throughs must be a whole number of 0 or more.',
    ]);
  });
  it('refuses a missing column and a repeated day', () => {
    expect(
      problems(() =>
        parseReportCsv('Date,Campaign,Ad group,Clicks,Sales\n2026-12-01,A,B,1,1', { region: 'na', today }),
      ),
    ).toEqual(['The header has no Purchases column.']);
    expect(
      problems(() =>
        parseReportCsv(`${HEAD}\n2026-12-01,A,B,1,1,0,0,0\n2026-12-01,A,B,2,1,0,0,0`, { region: 'na', today }),
      )[0],
    ).toMatch(/same day, campaign and ad group as line 2/);
  });
});

describe.skipIf(!hasDb)('importing into the database', () => {
  const { db, client: pg } = testDb();
  let brandId = '';
  let campaignId = '';
  let creatorA = '';
  let creatorB = '';
  let admin = { userId: '', role: 'admin' as const };

  beforeAll(async () => {
    const b = await makeBrand(db);
    brandId = b.id;
    const c = await makeCampaign(db, brandId);
    campaignId = c.id;
    creatorA = await makeCreator(db, ['manychat']);
    creatorB = await makeCreator(db, ['link-in-bio']);
    await enrol(db, campaignId, creatorA, 'a-' + uid());
    await enrol(db, campaignId, creatorB, 'b-' + uid());
    admin = { userId: await makeUser(db, 'admin'), role: 'admin' };
  });
  afterAll(async () => {
    await pg.end();
    await closeAppDb();
  });

  it('previews tags, then saves the assigned ones as imported links, once', async () => {
    const preview = await previewTags(brandId, TAGS);
    expect(preview.map((p) => [p.line, p.existing])).toEqual([
      [2, false],
      [3, false],
    ]);
    const assign = [
      { line: 2, campaignId, creatorId: creatorA, placement: 'manychat' as const },
      { line: 3, campaignId, creatorId: creatorB, placement: 'link-in-bio' as const },
    ];
    expect(await importTags(admin, brandId, TAGS, assign)).toEqual({ created: 2, skipped: 0 });
    const links = await db.select().from(s.trackingLinks).where(eq(s.trackingLinks.brandId, brandId));
    expect(links.map((l) => [l.creatorId, l.placement, l.source, l.url, l.aaAdgroupId]).sort()).toEqual(
      [
        [creatorA, 'manychat', 'imported', TAG(1), 'Imani Brooks'],
        [creatorB, 'link-in-bio', 'imported', TAG(2), 'Brooks, Imani (bio)'],
      ].sort(),
    );
    expect(await importTags(admin, brandId, TAGS, assign)).toEqual({ created: 0, skipped: 2 });
    expect((await previewTags(brandId, TAGS)).every((p) => p.existing)).toBe(true);
  });

  it('refuses assignments outside the brand or the campaign', async () => {
    const other = await makeBrand(db);
    const otherCampaign = await makeCampaign(db, other.id);
    const stranger = await makeCreator(db, ['manychat']);
    await expect(
      importTags(admin, brandId, TAGS, [
        { line: 2, campaignId: otherCampaign.id, creatorId: creatorA, placement: 'manychat' },
      ]),
    ).rejects.toThrow(/doesn’t belong to this brand/);
    await expect(
      importTags(admin, brandId, TAGS, [{ line: 2, campaignId, creatorId: stranger, placement: 'manychat' }]),
    ).rejects.toThrow(/isn’t on the chosen campaign/);
    await expect(
      importTags(admin, brandId, TAGS, [{ line: 9, campaignId, creatorId: creatorA, placement: 'manychat' }]),
    ).rejects.toBeInstanceOf(ActionError);
    await expect(
      importTags(admin, brandId, TAGS, [
        { line: 2, campaignId, creatorId: creatorA, placement: 'manychat' },
        { line: 3, campaignId, creatorId: creatorA, placement: 'manychat' },
      ]),
    ).rejects.toThrow(/already gets a tag/);
  });

  it('refuses, by line, a tag that would give a creator a second live link for a placement', async () => {
    const c = await makeCampaign(db, brandId);
    const creator = await makeCreator(db, ['manychat']);
    await enrol(db, c.id, creator, 'slot-' + uid());
    await makeLink(db, {
      brandId,
      campaignId: c.id,
      creatorId: creator,
      placement: 'manychat',
      aaCampaignId: c.aaCampaignId,
      aaAdgroupId: 'slot-api',
      aaCreativeId: 'mc',
    });
    const tags = `Campaign,Ad group,Tag\nSlot campaign,Slot group,${TAG(8)}`;
    const assign = [{ line: 2, campaignId: c.id, creatorId: creator, placement: 'manychat' as const }];
    await expect(importTags(admin, brandId, tags, assign)).rejects.toThrow(
      /^Line 2: that creator already has a live link for this placement/,
    );
    // once the platform link has ended, the console tag can take the slot
    await db.update(s.trackingLinks).set({ endedAt: new Date() }).where(eq(s.trackingLinks.creatorId, creator));
    expect(await importTags(admin, brandId, tags, assign)).toEqual({ created: 1, skipped: 0 });
  });

  it('previews a report without saving, then saves it onto the imported links only', async () => {
    // an API link whose ids look like a console row: the report must not write to it
    const apiLink = await makeLink(db, {
      brandId,
      campaignId,
      creatorId: creatorA,
      placement: 'link-in-bio',
      aaCampaignId: 'Winter glow',
      aaAdgroupId: 'API group',
      aaCreativeId: 'console',
    });
    const now = new Date('2026-12-07T12:00:00Z');
    const report = [
      'Date,Campaign,Ad group,Click-throughs,Purchases,Units sold,Sales,Total sales',
      '2026-12-01,Winter glow,Imani Brooks,40,2,2,59.98,70.00',
      '2026-12-02,Winter glow,Imani Brooks,0,0,0,0,0',
      '2026-12-01,Winter glow,"Brooks, Imani (bio)",12,1,1,29.99,29.99',
      '2026-12-01,Winter glow,API group,7,0,0,0,0',
      '2026-12-01,Brand newsletter,Email,5,1,1,10,10',
    ].join('\n');
    const preview = await importReport(admin, brandId, report, { commit: false, now });
    expect(preview).toEqual({ rows: 5, matched: 3, unmatched: 2, from: '2026-12-01', to: '2026-12-02' });
    const links = await db
      .select({ id: s.trackingLinks.id, adGroup: s.trackingLinks.aaAdgroupId })
      .from(s.trackingLinks)
      .where(and(eq(s.trackingLinks.brandId, brandId), eq(s.trackingLinks.source, 'imported')));
    const imani = links.find((l) => l.adGroup === 'Imani Brooks')!.id;
    expect(await db.select().from(s.linkDailyMetrics).where(eq(s.linkDailyMetrics.linkId, imani))).toHaveLength(0);

    await importReport(admin, brandId, report, { commit: true, now });
    const rows = await db
      .select()
      .from(s.linkDailyMetrics)
      .where(eq(s.linkDailyMetrics.linkId, imani))
      .orderBy(s.linkDailyMetrics.day);
    expect(rows.map((r) => [r.day, r.clicks, r.salesCents, r.totalSalesCents, r.masked])).toEqual([
      ['2026-12-01', 40, 5998, 7000, false],
      ['2026-12-02', 0, 0, 0, false],
    ]);
    expect(await db.select().from(s.linkDailyMetrics).where(eq(s.linkDailyMetrics.linkId, apiLink))).toHaveLength(0);
    const loose = await db.select().from(s.unmatchedDailyMetrics).where(eq(s.unmatchedDailyMetrics.brandId, brandId));
    expect(loose.map((u) => [u.tagKey, u.source]).sort()).toEqual([
      ['Brand newsletter/Email/console', 'imported'],
      ['Winter glow/API group/console', 'imported'],
    ]);
    const runs = await db.select().from(s.syncRuns).where(eq(s.syncRuns.brandId, brandId));
    expect(runs.map((r) => [r.kind, r.status, r.rowsIn])).toEqual([['csv-import', 'ok', 5]]);
    const recompute = await db
      .select({ payload: s.jobs.payload })
      .from(s.jobs)
      .where(like(s.jobs.dedupeKey, `statements.recompute:%:${brandId}:${runs[0].id}`));
    expect(recompute.map((j) => j.payload)).toEqual([expect.objectContaining({ month: '2026-12', brandId })]);
    const audits = await db
      .select()
      .from(s.auditLog)
      .where(and(eq(s.auditLog.brandId, brandId), eq(s.auditLog.action, 'amazon.csv_import')));
    expect(audits).toHaveLength(1);

    // importing the same file again changes nothing
    await importReport(admin, brandId, report, { commit: true, now });
    expect(await db.select().from(s.linkDailyMetrics).where(eq(s.linkDailyMetrics.linkId, imani))).toHaveLength(2);
  });

  it('flags a tag under 10 lifetime clicks reading zero as masked', async () => {
    const creator = await makeCreator(db, ['manychat']);
    await enrol(db, campaignId, creator, 'quiet-' + uid());
    const tags = `Campaign,Ad group,Tag\nQuiet campaign,Quiet group,${TAG(7)}`;
    await importTags(admin, brandId, tags, [{ line: 2, campaignId, creatorId: creator, placement: 'manychat' }]);
    await importReport(
      admin,
      brandId,
      'Date,Campaign,Ad group,Clicks,Purchases,Sales\n2026-12-01,Quiet campaign,Quiet group,0,0,0',
      {
        commit: true,
        now: new Date('2026-12-07T12:00:00Z'),
      },
    );
    const [link] = await db.select().from(s.trackingLinks).where(eq(s.trackingLinks.creatorId, creator));
    const [row] = await db.select().from(s.linkDailyMetrics).where(eq(s.linkDailyMetrics.linkId, link.id));
    expect(row.masked).toBe(true);
  });
});
