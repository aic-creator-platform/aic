/* AIC Creator Platform: building a creator's tracking link from Amazon's non-macro template tag, under Amazon's
   rules (build/amazon-attribution-api.md):

   - aa_campaignid (the AIC campaign), aa_adgroupid (the creator in it) and aa_creativeid (the placement): at most
     255 characters, and none of / & = # ? + ' " % $, even URL-escaped. We go further and allow only characters
     that never need escaping in a URL, so a value is always written exactly as Amazon will read it.
   - Any ref_ or tag parameter already on the product URL is removed before the Attribution tag is added (with the
     other Amazon referral and Associates markers, and /ref=... path segments).
   - The landing page is an Amazon retail page, over https. One tag has one landing URL: the URL is fixed when the
     link is made (links.ts never changes a saved link).

   Pure functions, no database: unit tested in tests/unit/amazon/tags.test.ts. */

export class TagError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'TagError';
  }
}

/** Amazon's retail domains (amazon.<tld> and www.amazon.<tld>) */
const AMAZON_TLDS = [
  'com',
  'ca',
  'com.mx',
  'com.br',
  'co.uk',
  'ie',
  'de',
  'fr',
  'it',
  'es',
  'nl',
  'se',
  'pl',
  'com.be',
  'com.tr',
  'ae',
  'sa',
  'eg',
  'in',
  'co.jp',
  'com.au',
  'sg',
];
const AMAZON_HOSTS = new Set(AMAZON_TLDS.flatMap((t) => ['amazon.' + t, 'www.amazon.' + t]));

export function isAmazonHost(host: string): boolean {
  return AMAZON_HOSTS.has(host.toLowerCase());
}

/** the characters Amazon forbids in aa_* values */
export const TAG_FORBIDDEN = ['/', '&', '=', '#', '?', '+', "'", '"', '%', '$'] as const;
/** what we allow: URL characters that never need escaping, minus Amazon's forbidden ones */
const TAG_ALLOWED = /^[A-Za-z0-9._~!*();:@,-]+$/;

/** null when `v` is a valid aa_* value, otherwise a message saying why not */
export function tagValueProblem(v: unknown, label = 'The tag value'): string | null {
  if (typeof v !== 'string' || v.length === 0) return `${label} is empty.`;
  if (v.length > 255) return `${label} is longer than Amazon's 255 characters.`;
  const bad = TAG_FORBIDDEN.find((c) => v.includes(c));
  if (bad) return `${label} can't contain ${bad} (Amazon refuses it, even escaped).`;
  if (!TAG_ALLOWED.test(v)) return `${label} can only use letters, digits and . _ ~ - ! * ( ) ; : @ ,`;
  return null;
}

export function isValidTagValue(v: unknown): v is string {
  return tagValueProblem(v) === null;
}

/** query parameters that mark a referral, an affiliate or an earlier Attribution tag */
const STRIPPED = new Set([
  'tag',
  'ref',
  'ref_',
  'maas',
  'aa_campaignid',
  'aa_adgroupid',
  'aa_creativeid',
  'linkcode',
  'linkid',
  'ascsubtag',
  'camp',
  'creative',
  'creativeasin',
]);
const stripped = (key: string) => {
  const k = key.toLowerCase();
  return STRIPPED.has(k) || k.startsWith('pd_rd_') || k.startsWith('pf_rd_');
};

/** a parameter name or path segment as the browser and Amazon will read it ("+" is a space in a query) */
function decodeName(raw: string): string {
  try {
    return decodeURIComponent(raw.replace(/\+/g, ' '));
  } catch {
    throw new TagError('The page address has a part AIC can’t read. Copy it again from Amazon.');
  }
}

/** an Amazon product or Store page URL, cleaned for tagging: https, no referral or tag parameters, no fragment */
export function cleanLandingUrl(input: string): string {
  const raw = typeof input === 'string' ? input.trim() : '';
  if (!raw || raw.length > 2000) throw new TagError('Add the Amazon product or Store page address.');
  let u: URL;
  try {
    u = new URL(raw);
  } catch {
    throw new TagError('Use the full Amazon page address, starting with https://');
  }
  if (u.protocol !== 'https:' && u.protocol !== 'http:') throw new TagError('Use an https:// Amazon page address.');
  if (u.username || u.password || u.port) throw new TagError('Use a plain Amazon page address.');
  const host = u.hostname.toLowerCase();
  if (!isAmazonHost(host)) throw new TagError('Links can only land on an Amazon page (for example amazon.com).');
  // a /ref=... segment is a referral marker too, however it's escaped
  const path =
    u.pathname
      .split('/')
      .filter((seg) => !/^ref=/i.test(decodeName(seg)))
      .join('/') || '/';
  // the query is split by hand, so the values Amazon gave stay byte for byte as they were; names are compared
  // decoded, so %74ag= or ref%5F= go too
  const pairs = u.search
    .slice(1)
    .split('&')
    .filter((p) => p && !stripped(decodeName(p.split('=')[0])));
  return 'https://' + host + path + (pairs.length ? '?' + pairs.join('&') : '');
}

const TEMPLATE_KEYS = ['aa_campaignid', 'aa_adgroupid', 'aa_creativeid'] as const;

/** Amazon's non-macro template tag as ordered key/value pairs; throws when it isn't one */
export function parseTemplate(tag: string): [string, string][] {
  const t = (typeof tag === 'string' ? tag.trim() : '').replace(/^[?&]/, '');
  if (!t || t.length > 1000 || /\s|#|:\/\//.test(t))
    throw new TagError('Amazon’s template tag is not in the expected form.');
  const pairs: [string, string][] = [];
  for (const part of t.split('&')) {
    if (!part) continue;
    const i = part.indexOf('=');
    const k = i < 0 ? part : part.slice(0, i);
    const v = i < 0 ? '' : part.slice(i + 1);
    if (!/^[A-Za-z0-9_]{1,40}$/.test(k)) throw new TagError('Amazon’s template tag is not in the expected form.');
    const placeholder = (TEMPLATE_KEYS as readonly string[]).includes(k.toLowerCase());
    if (!placeholder && !/^[A-Za-z0-9._~-]{1,200}$/.test(v)) {
      throw new TagError('Amazon’s template tag is not in the expected form.');
    }
    pairs.push([k, v]);
  }
  for (const k of TEMPLATE_KEYS) {
    if (pairs.filter(([key]) => key.toLowerCase() === k).length !== 1) {
      throw new TagError('Amazon’s template tag is missing ' + k + '.');
    }
  }
  if (!pairs.some(([k]) => k.toLowerCase() === 'maas')) throw new TagError('Amazon’s template tag has no maas value.');
  return pairs;
}

export interface LinkParts {
  productUrl: string;
  templateTag: string;
  aaCampaignId: string;
  aaAdgroupId: string;
  aaCreativeId: string;
}

/** the creator's tracking link: the cleaned landing page plus the template with our three values filled in */
export function buildCreatorLink(p: LinkParts): string {
  const problem =
    tagValueProblem(p.aaCampaignId, 'The campaign’s Amazon id (aa_campaignid)') ??
    tagValueProblem(p.aaAdgroupId, 'The creator’s Amazon id (aa_adgroupid)') ??
    tagValueProblem(p.aaCreativeId, 'The placement’s Amazon id (aa_creativeid)');
  if (problem) throw new TagError(problem);
  const landing = cleanLandingUrl(p.productUrl);
  const values: Record<(typeof TEMPLATE_KEYS)[number], string> = {
    aa_campaignid: p.aaCampaignId,
    aa_adgroupid: p.aaAdgroupId,
    aa_creativeid: p.aaCreativeId,
  };
  const tag = parseTemplate(p.templateTag)
    .map(([k, v]) => {
      const ours = values[k.toLowerCase() as keyof typeof values];
      return k + '=' + (ours ?? v);
    })
    .join('&');
  return landing + (landing.includes('?') ? '&' : '?') + tag;
}

export interface ParsedTagUrl {
  /** the URL as given, trimmed (a console tag is used exactly as Amazon made it) */
  url: string;
  /** the page it lands on, without the tag */
  landingUrl: string;
  aaCampaignId: string | null;
  aaAdgroupId: string | null;
  aaCreativeId: string | null;
}

/** an Attribution tag URL (from the Amazon Ads console's tag export): must be an https Amazon page with a maas
    parameter; its aa_* values, when present, must follow Amazon's rules (checked raw and decoded) */
export function parseTagUrl(input: string): ParsedTagUrl {
  const url = typeof input === 'string' ? input.trim() : '';
  if (!url || url.length > 2000) throw new TagError('The tag URL is empty or too long.');
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    throw new TagError('The tag is not a full URL.');
  }
  if (u.protocol !== 'https:') throw new TagError('The tag URL must start with https://');
  if (u.username || u.password || u.port || !isAmazonHost(u.hostname)) {
    throw new TagError('The tag URL must land on an Amazon page.');
  }
  const raw = new Map<string, string>();
  for (const part of u.search.slice(1).split('&')) {
    if (!part) continue;
    const i = part.indexOf('=');
    const k = decodeName(i < 0 ? part : part.slice(0, i)).toLowerCase();
    if (raw.has(k) && TEMPLATE_KEYS.includes(k as (typeof TEMPLATE_KEYS)[number])) {
      throw new TagError('The tag URL repeats ' + k + '.');
    }
    raw.set(k, i < 0 ? '' : part.slice(i + 1));
  }
  if (!raw.get('maas')) throw new TagError('The URL is not an Amazon Attribution tag (it has no maas parameter).');
  const value = (k: (typeof TEMPLATE_KEYS)[number]): string | null => {
    const v = raw.get(k);
    if (v === undefined) return null;
    let decoded: string;
    try {
      decoded = decodeURIComponent(v.replace(/\+/g, ' '));
    } catch {
      throw new TagError(`The tag's ${k} is not valid.`);
    }
    const problem = tagValueProblem(v, `The tag's ${k}`) ?? tagValueProblem(decoded, `The tag's ${k}`);
    if (problem) throw new TagError(problem);
    return v;
  };
  return {
    url,
    landingUrl: cleanLandingUrl(url),
    aaCampaignId: value('aa_campaignid'),
    aaAdgroupId: value('aa_adgroupid'),
    aaCreativeId: value('aa_creativeid'),
  };
}
