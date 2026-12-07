/* Building creator links from Amazon's template tag (lib/server/amazon/tags.ts): Amazon's rules for aa_* values,
   stripping ref_ and tag parameters, Amazon-only landing pages, and reading console tag URLs. */
import { describe, expect, it } from 'vitest';
import {
  buildCreatorLink,
  cleanLandingUrl,
  isValidTagValue,
  parseTagUrl,
  parseTemplate,
  TAG_FORBIDDEN,
  tagValueProblem,
  TagError,
} from '@/lib/server/amazon/tags';

const TEMPLATE =
  '?maas=maas_adg_api_123456789_static_9_99&ref_=aa_maas&tag=maas&aa_campaignid={insertCampaignId}&aa_adgroupid={insertAdGroupId}&aa_creativeid={insertAdiD}';

describe('aa_* values', () => {
  it('accepts plain ids up to 255 characters', () => {
    expect(isValidTagValue('588120031')).toBe(true);
    expect(isValidTagValue('imani-brooks')).toBe(true);
    expect(isValidTagValue('a_b.c~d-e')).toBe(true);
    expect(isValidTagValue('x'.repeat(255))).toBe(true);
  });
  it('refuses empty and too long values', () => {
    expect(tagValueProblem('')).toMatch(/empty/);
    expect(tagValueProblem('x'.repeat(256))).toMatch(/255/);
    expect(tagValueProblem(undefined)).toMatch(/empty/);
  });
  it.each([...TAG_FORBIDDEN])('refuses %s', (c) => {
    expect(isValidTagValue('ab' + c + 'cd')).toBe(false);
    expect(tagValueProblem('ab' + c + 'cd')).toContain(c);
  });
  it('refuses forbidden characters even URL-escaped', () => {
    for (const escaped of ['a%2Fb', 'a%26b', 'a%3Db', 'a%23b', 'a%3Fb', 'a%2Bb', 'a%27b', 'a%22b', 'a%25b', 'a%24b']) {
      expect(isValidTagValue(escaped)).toBe(false);
    }
  });
  it('refuses spaces, control characters, non-ASCII and other characters that need escaping', () => {
    for (const v of ['a b', 'a\tb', 'a\nb', 'café', 'a<b', 'a|b', 'a{b}', 'a\\b', 'a`b']) {
      expect(isValidTagValue(v)).toBe(false);
    }
  });
});

describe('cleanLandingUrl', () => {
  it('removes ref_, tag, ref, Associates and old Attribution parameters, /ref= paths and the fragment', () => {
    expect(
      cleanLandingUrl(
        'https://www.amazon.com/Vitamin-Serum/dp/B0CXYZ1234/ref=sr_1_3?crid=2X&tag=someaffil-20&ref_=nav&th=1&linkCode=ll1&ascsubtag=x&pd_rd_w=abc&aa_campaignid=old&maas=x#reviews',
      ),
    ).toBe('https://www.amazon.com/Vitamin-Serum/dp/B0CXYZ1234?crid=2X&th=1');
  });
  it('matches parameter names and /ref= segments decoded, so escaped ones go too', () => {
    expect(
      cleanLandingUrl(
        'https://www.amazon.com/dp/B01/ref%3Dsr_1_3?%74ag=affil-20&ref%5F=nav&Tag=x&%61a_campaignid=1&th=1',
      ),
    ).toBe('https://www.amazon.com/dp/B01?th=1');
    expect(() => cleanLandingUrl('https://www.amazon.com/dp/B01?%E0%A4%A=1')).toThrow(TagError);
    // a decoded aa_* name in a console tag is checked like a plain one
    expect(() => parseTagUrl('https://www.amazon.com/dp/B01?maas=x&%61a_adgroupid=a%2Fb')).toThrow(TagError);
  });
  it('upgrades http to https and lowercases the host', () => {
    expect(cleanLandingUrl('http://WWW.Amazon.co.uk/dp/B01')).toBe('https://www.amazon.co.uk/dp/B01');
  });
  it('allows Amazon Store pages', () => {
    expect(cleanLandingUrl('https://www.amazon.com/stores/Haverly/page/ABC-123')).toBe(
      'https://www.amazon.com/stores/Haverly/page/ABC-123',
    );
  });
  it.each([
    'https://amazon.evil.com/dp/B01',
    'https://www.amazon.com.evil.com/dp/B01',
    'https://evil.com/?u=https://www.amazon.com/dp/B01',
    'https://smile.amazon.com.attacker.net/dp/B01',
    'https://user:pass@www.amazon.com/dp/B01',
    'https://www.amazon.com:8443/dp/B01',
    'javascript:alert(1)',
    'ftp://www.amazon.com/dp/B01',
    'www.amazon.com/dp/B01',
    '',
  ])('refuses %s', (u) => {
    expect(() => cleanLandingUrl(u)).toThrow(TagError);
  });
});

describe('parseTemplate', () => {
  it('reads Amazon’s template, placeholders and all', () => {
    const pairs = parseTemplate(TEMPLATE);
    expect(pairs.map(([k]) => k)).toEqual(['maas', 'ref_', 'tag', 'aa_campaignid', 'aa_adgroupid', 'aa_creativeid']);
  });
  it.each([
    ['missing aa_creativeid', '?maas=x&aa_campaignid={a}&aa_adgroupid={b}'],
    ['no maas', '?ref_=aa_maas&aa_campaignid={a}&aa_adgroupid={b}&aa_creativeid={c}'],
    ['a second aa_campaignid', TEMPLATE + '&aa_campaignid=1'],
    ['a full URL', 'https://evil.com/?maas=x&aa_campaignid={a}&aa_adgroupid={b}&aa_creativeid={c}'],
    ['a fragment', TEMPLATE + '#x'],
    ['a space', TEMPLATE.replace('ref_=aa_maas', 'ref_=aa maas')],
    ['an odd value', TEMPLATE.replace('tag=maas', 'tag=<script>')],
  ])('refuses a template with %s', (_label, t) => {
    expect(() => parseTemplate(t)).toThrow(TagError);
  });
});

describe('buildCreatorLink', () => {
  it('fills the three values into the template on the cleaned product page', () => {
    const url = buildCreatorLink({
      productUrl: 'https://www.amazon.com/dp/B0CXYZ1234?tag=old-20&ref_=sr&th=1',
      templateTag: TEMPLATE,
      aaCampaignId: '588120031',
      aaAdgroupId: 'imani-brooks',
      aaCreativeId: 'mc',
    });
    expect(url).toBe(
      'https://www.amazon.com/dp/B0CXYZ1234?th=1&maas=maas_adg_api_123456789_static_9_99&ref_=aa_maas&tag=maas' +
        '&aa_campaignid=588120031&aa_adgroupid=imani-brooks&aa_creativeid=mc',
    );
    // one tag parameter and one ref_ only: Amazon's
    const q = new URL(url).searchParams;
    expect(q.getAll('tag')).toEqual(['maas']);
    expect(q.getAll('ref_')).toEqual(['aa_maas']);
  });
  it('starts the query when the page has none', () => {
    expect(
      buildCreatorLink({
        productUrl: 'https://www.amazon.com/dp/B01',
        templateTag: TEMPLATE.slice(1),
        aaCampaignId: 'c1',
        aaAdgroupId: 'g1',
        aaCreativeId: 'lib',
      }),
    ).toMatch(/^https:\/\/www\.amazon\.com\/dp\/B01\?maas=/);
  });
  it('refuses invalid values and non-Amazon pages', () => {
    const base = {
      productUrl: 'https://www.amazon.com/dp/B01',
      templateTag: TEMPLATE,
      aaCampaignId: 'c1',
      aaAdgroupId: 'g1',
      aaCreativeId: 'mc',
    };
    expect(() => buildCreatorLink({ ...base, aaAdgroupId: 'imani&brooks' })).toThrow(/can't contain &/);
    expect(() => buildCreatorLink({ ...base, aaCampaignId: 'a%2Fb' })).toThrow(TagError);
    expect(() => buildCreatorLink({ ...base, aaCreativeId: '' })).toThrow(/empty/);
    expect(() => buildCreatorLink({ ...base, productUrl: 'https://example.com/dp/B01' })).toThrow(/Amazon page/);
  });
});

describe('parseTagUrl (console tags)', () => {
  it('reads a console tag and its landing page', () => {
    const t = parseTagUrl('  https://www.amazon.com/dp/B01?maas=maas_adg_88B5C1B2_afap_abs&ref_=aa_maas&tag=maas  ');
    expect(t.url).toBe('https://www.amazon.com/dp/B01?maas=maas_adg_88B5C1B2_afap_abs&ref_=aa_maas&tag=maas');
    expect(t.landingUrl).toBe('https://www.amazon.com/dp/B01');
    expect(t.aaCampaignId).toBeNull();
  });
  it('reads aa_* values when present and checks them raw and decoded', () => {
    const ok = parseTagUrl('https://www.amazon.com/dp/B01?maas=x&aa_campaignid=1&aa_adgroupid=g&aa_creativeid=c');
    expect([ok.aaCampaignId, ok.aaAdgroupId, ok.aaCreativeId]).toEqual(['1', 'g', 'c']);
    expect(() => parseTagUrl('https://www.amazon.com/dp/B01?maas=x&aa_adgroupid=a%2Fb')).toThrow(TagError);
    expect(() => parseTagUrl('https://www.amazon.com/dp/B01?maas=x&aa_adgroupid=a+b')).toThrow(TagError);
    expect(() => parseTagUrl('https://www.amazon.com/dp/B01?maas=x&aa_adgroupid=1&aa_adgroupid=2')).toThrow(/repeats/);
  });
  it('refuses URLs that are not Attribution tags on Amazon', () => {
    expect(() => parseTagUrl('https://www.amazon.com/dp/B01?tag=affil-20')).toThrow(/maas/);
    expect(() => parseTagUrl('http://www.amazon.com/dp/B01?maas=x')).toThrow(/https/);
    expect(() => parseTagUrl('https://amaz0n.com/dp/B01?maas=x')).toThrow(/Amazon/);
    expect(() => parseTagUrl('not a url')).toThrow(TagError);
  });
});
