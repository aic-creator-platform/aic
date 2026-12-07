/* AIC Creator Platform: queries behind the Media screens (/brand/media, /admin/media) and the admin's
   "didn't post" count. Returns stand-in data: the posts are built once from each creator's figures on the Creators
   tables (their 30-day clicks and link sales), so views, sales and sales per 1,000 views agree with the rest of the
   app. Stage 13 swaps the body of getMediaData for the daily post-metrics job (Instagram and Facebook) joined to
   link sales by creator and date, and keeps the shape in lib/media.ts. */
import { dayNames } from '@/lib/format';
import { addDays, rangeToday } from '@/lib/range';
import { findBrand } from '@/lib/server/team';
import { SALES } from './standins';
import { spans, type MediaCreator, type MediaData, type MediaPlatform, type MediaPost } from '@/lib/media';

/** days held: the 60 days to yesterday (the last day with figures), so a 30-day range has 30 days before it to
    compare with. The window moves with the calendar, like every other range. */
const HELD = 60;

type Spec = {
  id: string;
  name: string;
  handle: string;
  img?: string;
  brandId: string;
  campaigns: string[];
  /** Facebook page as well as Instagram */
  fb: boolean;
  clicks: number;
  sales: number;
  perWeek: number;
  /** first day posting for this brand (a campaign that started later), and days since the last post */
  startDay?: number;
  quiet?: number;
  thumbs: string[];
  seed: number;
};

const BRANDS = [
  { id: 'haverly-skin', name: 'Haverly Skin' },
  { id: 'northfield-naturals', name: 'Northfield Naturals' },
];

const CAMPAIGNS = [
  { name: 'Winter glow', brandId: 'haverly-skin' },
  { name: 'Holiday sets', brandId: 'haverly-skin' },
  { name: 'Retinol launch', brandId: 'haverly-skin' },
  { name: 'Morning routine', brandId: 'northfield-naturals' },
];

const P = {
  amber: 'products/product-amber-dropper.jpg',
  black: 'products/product-black-jar.jpg',
  frosted: 'products/product-frosted-jar.jpg',
  gift: 'products/product-serum-gift-set.jpg',
  capsule: 'products/product-capsule-bottle.jpg',
  tripod: 'footer/phone-tripod-living-room.jpg',
};

const ALT: Record<string, string> = {
  [P.amber]: 'Amber glass dropper bottle of serum',
  [P.black]: 'Black jar of night cream',
  [P.frosted]: 'Frosted glass jar of moisturizer',
  [P.gift]: 'Serum gift set in its box',
  [P.capsule]: 'Bottle of daily capsules',
  [P.tripod]: 'Phone on a tripod in a living room, set up to film',
};

/* Clicks and sales (final plus settling) are each creator's 30-day figures on the brand's Creators table and the
   admin Creators table. Views come out at 0.7 to 1.3 clicks per 100 views. */
const SPECS: Spec[] = [
  {
    id: 'imani-brooks',
    name: 'Imani Brooks',
    handle: 'imanimakes',
    img: 'creators/creator-gimbal-grey-square.jpg',
    brandId: 'haverly-skin',
    campaigns: ['Winter glow', 'Retinol launch'],
    fb: true,
    clicks: 2410,
    sales: 7502.58,
    perWeek: 4.2,
    thumbs: ['creators/creator-gimbal-grey.jpg', P.amber, 'creators/creator-gimbal-grey-square.jpg', P.frosted],
    seed: 11,
  },
  {
    id: 'sadie-quinn',
    name: 'Sadie Quinn',
    handle: 'sadiequinn',
    img: 'creators/creator-red-hair-beanie.jpg',
    brandId: 'haverly-skin',
    campaigns: ['Winter glow'],
    fb: true,
    clicks: 1733,
    sales: 4942.71,
    perWeek: 3.6,
    thumbs: ['creators/creator-red-hair-beanie.jpg', P.amber, P.black],
    seed: 12,
  },
  {
    id: 'marcus-webb',
    name: 'Marcus Webb',
    handle: 'marcuswebb',
    img: 'creators/creator-hand-chin-teal.jpg',
    brandId: 'haverly-skin',
    campaigns: ['Winter glow'],
    fb: false,
    clicks: 1634,
    sales: 4399.2,
    perWeek: 3.1,
    thumbs: ['creators/creator-hand-chin-teal.jpg', P.frosted, P.amber],
    seed: 13,
  },
  {
    id: 'ana-ferreira',
    name: 'Ana Ferreira',
    handle: 'ana.ferreira',
    img: 'creators/creator-curls-outdoor.jpg',
    brandId: 'haverly-skin',
    campaigns: ['Winter glow'],
    fb: true,
    clicks: 1420,
    sales: 3607.36,
    perWeek: 2.8,
    thumbs: ['creators/creator-curls-outdoor.jpg', P.amber, P.tripod],
    seed: 14,
  },
  {
    id: 'theo-lindqvist',
    name: 'Theo Lindqvist',
    handle: 'theo.lindq',
    img: 'creators/creator-glasses-green-tee.jpg',
    brandId: 'haverly-skin',
    campaigns: ['Holiday sets'],
    fb: true,
    clicks: 1098,
    sales: 3175.78,
    perWeek: 2.4,
    thumbs: ['creators/creator-glasses-green-tee.jpg', P.gift, P.black],
    seed: 15,
  },
  {
    id: 'priya-raman',
    name: 'Priya Raman',
    handle: 'priyaraman',
    img: 'creators/creator-long-hair-park.jpg',
    brandId: 'haverly-skin',
    campaigns: ['Winter glow', 'Retinol launch'],
    fb: false,
    clicks: 1101,
    sales: 2971.94,
    perWeek: 2.6,
    thumbs: ['creators/creator-long-hair-park.jpg', P.black, P.amber],
    seed: 16,
  },
  {
    id: 'jade-okafor',
    name: 'Jade Okafor',
    handle: 'jadeokafor',
    img: 'creators/creator-ring-light-phone.jpg',
    brandId: 'haverly-skin',
    campaigns: ['Holiday sets'],
    fb: true,
    clicks: 1017,
    sales: 2341.04,
    perWeek: 2.2,
    thumbs: ['creators/creator-ring-light-phone.jpg', P.gift, P.tripod],
    seed: 17,
  },
  {
    id: 'lena-morales',
    name: 'Lena Morales',
    handle: 'lenamorales',
    img: 'creators/creator-phone-call-cream.jpg',
    brandId: 'haverly-skin',
    campaigns: ['Holiday sets'],
    fb: true,
    clicks: 900,
    sales: 2135.15,
    perWeek: 1.9,
    thumbs: ['creators/creator-phone-call-cream.jpg', P.gift, P.frosted],
    seed: 18,
  },
  {
    id: 'grace-mwangi',
    name: 'Grace Mwangi',
    handle: 'gracemwangi',
    brandId: 'haverly-skin',
    campaigns: ['Holiday sets'],
    fb: false,
    clicks: 452,
    sales: 1482.6,
    perWeek: 1.6,
    thumbs: [P.gift, P.frosted, P.tripod],
    seed: 19,
  },
  {
    id: 'hollis-grant',
    name: 'Hollis Grant',
    handle: 'hollisgrant',
    brandId: 'haverly-skin',
    campaigns: ['Winter glow'],
    fb: true,
    clicks: 468,
    sales: 1030.6,
    perWeek: 1.4,
    quiet: 9,
    thumbs: [P.amber, P.tripod, P.black],
    seed: 20,
  },
  {
    id: 'iris-fenn',
    name: 'Iris Fenn',
    handle: 'irisfenn',
    brandId: 'haverly-skin',
    campaigns: ['Holiday sets'],
    fb: false,
    clicks: 371,
    sales: 1183.9,
    perWeek: 1.5,
    quiet: 8,
    thumbs: [P.gift, P.black, P.tripod],
    seed: 21,
  },
  {
    id: 'mei-tanaka',
    name: 'Mei Tanaka',
    handle: 'meitanaka',
    brandId: 'haverly-skin',
    campaigns: ['Winter glow'],
    fb: false,
    clicks: 402,
    sales: 869.6,
    perWeek: 1.3,
    quiet: 12,
    thumbs: [P.frosted, P.amber, P.tripod],
    seed: 22,
  },
  {
    id: 'yara-haddad',
    name: 'Yara Haddad',
    handle: 'yarahaddad',
    brandId: 'haverly-skin',
    campaigns: ['Retinol launch'],
    fb: true,
    clicks: 398,
    sales: 916.95,
    perWeek: 2.4,
    startDay: 44,
    thumbs: [P.black, P.amber, P.tripod],
    seed: 23,
  },
  {
    id: 'hattie-lowe',
    name: 'Hattie Lowe',
    handle: 'hattielowe',
    brandId: 'haverly-skin',
    campaigns: ['Holiday sets'],
    fb: false,
    clicks: 201,
    sales: 576.8,
    perWeek: 1.2,
    quiet: 34,
    thumbs: [P.gift, P.tripod],
    seed: 24,
  },
  {
    id: 'rafe-donnelly',
    name: 'Rafe Donnelly',
    handle: 'rafedonnelly',
    brandId: 'northfield-naturals',
    campaigns: ['Morning routine'],
    fb: true,
    clicks: 2604,
    sales: 7128.95,
    perWeek: 4,
    thumbs: [P.capsule, P.tripod, P.frosted],
    seed: 31,
  },
  {
    id: 'theo-lindqvist',
    name: 'Theo Lindqvist',
    handle: 'theo.lindq',
    img: 'creators/creator-glasses-green-tee.jpg',
    brandId: 'northfield-naturals',
    campaigns: ['Morning routine'],
    fb: true,
    clicks: 958,
    sales: 2776.25,
    perWeek: 1.8,
    thumbs: [P.capsule, 'creators/creator-glasses-green-tee.jpg'],
    seed: 32,
  },
  {
    id: 'ana-ferreira',
    name: 'Ana Ferreira',
    handle: 'ana.ferreira',
    img: 'creators/creator-curls-outdoor.jpg',
    brandId: 'northfield-naturals',
    campaigns: ['Morning routine'],
    fb: true,
    clicks: 812,
    sales: 2228.1,
    perWeek: 1.6,
    thumbs: ['creators/creator-curls-outdoor.jpg', P.capsule],
    seed: 33,
  },
  {
    id: 'jade-okafor',
    name: 'Jade Okafor',
    handle: 'jadeokafor',
    img: 'creators/creator-ring-light-phone.jpg',
    brandId: 'northfield-naturals',
    campaigns: ['Morning routine'],
    fb: true,
    clicks: 694,
    sales: 1867.8,
    perWeek: 1.5,
    quiet: 10,
    thumbs: [P.capsule, 'creators/creator-ring-light-phone.jpg'],
    seed: 34,
  },
  {
    id: 'lena-morales',
    name: 'Lena Morales',
    handle: 'lenamorales',
    img: 'creators/creator-phone-call-cream.jpg',
    brandId: 'northfield-naturals',
    campaigns: ['Morning routine'],
    fb: true,
    clicks: 731,
    sales: 2073.35,
    perWeek: 1.4,
    thumbs: ['creators/creator-phone-call-cream.jpg', P.capsule],
    seed: 35,
  },
  {
    id: 'niamh-corrigan',
    name: 'Niamh Corrigan',
    handle: 'niamhcorrigan',
    brandId: 'northfield-naturals',
    campaigns: ['Morning routine'],
    fb: false,
    clicks: 1088,
    sales: 3360.9,
    perWeek: 2.2,
    thumbs: [P.capsule, P.frosted, P.tripod],
    seed: 36,
  },
];

const CAPTIONS: Record<string, string[]> = {
  'Winter glow': [
    'My winter morning routine with the Vitamin C serum',
    'Dull December skin? This is what I changed',
    'Get ready with me: winter glow edition',
    'The amber bottle everyone keeps asking about',
    'Two weeks of Vitamin C, honest update',
    'What I put on before a 6am shoot',
    'Glow without makeup, 3 steps',
    'Cold wind, dry skin: my fix',
  ],
  'Holiday sets': [
    'Unboxing the Haverly holiday set',
    'Gift guide: the set I am giving my sister',
    'Under $50 skincare gifts that look expensive',
    "What's inside the holiday set, piece by piece",
    'Wrapping gifts and talking skincare',
    'Stocking stuffers for the skincare person',
  ],
  'Retinol launch': [
    'Retinol for beginners: how I started',
    'Night 1 with the new Haverly retinol',
    'Day 10 on retinol, close-up check',
    'How I layer retinol without the flaking',
    'Answering your retinol questions',
  ],
  'Morning routine': [
    'My 7am morning routine, start to finish',
    'What is on my supplement shelf',
    'Morning smoothie and my daily capsules',
    '30 days of a calmer morning',
    'Slow morning, real breakfast',
    'The counter jar everyone asks about',
  ],
};

const TIMES = ['7:12 am', '8:40 am', '11:05 am', '12:30 pm', '5:48 pm', '6:15 pm', '7:42 pm', '8:20 pm', '9:05 pm'];

function rng(seed: number) {
  let a = seed * 2654435761;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** share of a post's lifetime views gained on each day after posting */
const CURVE = (() => {
  const w = [0.27, 0.2, 0.13, 0.09, 0.065];
  while (w.length < HELD) w.push(w[w.length - 1] * 0.82);
  return w;
})();

/** the last 30 days follow the brand's own daily sales (Nov 3 to Dec 2), so the newest, still settling days run
    lower here just as they do on the overview */
const SALES_MEAN = SALES.reduce((a, b) => a + b, 0) / SALES.length;
function shape(d: number): number {
  const i = d - (HELD - SALES.length);
  return i >= 0 ? SALES[i] / SALES_MEAN : 1;
}

const ALPHA = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789_';

function build(start: string): MediaData {
  const days = dayNames(HELD, new Date(start + 'T12:00:00'));
  const dates = days.map((d, i) => d + ', ' + addDays(start, i).slice(0, 4));
  const creators: MediaCreator[] = [];
  const posts: MediaPost[] = [];
  const { cur } = spans(HELD, 30);

  for (const s of SPECS) {
    const r = rng(s.seed);
    const key = s.id + '@' + s.brandId;
    const brandName = BRANDS.find((b) => b.id === s.brandId)!.name;
    const accounts: { platform: MediaPlatform; handle: string }[] = [{ platform: 'instagram', handle: '@' + s.handle }];
    if (s.fb) accounts.push({ platform: 'facebook', handle: s.name });
    const mine: MediaPost[] = [];
    const first = s.startDay ?? 0;
    const lastDay = HELD - 1 - (s.quiet ?? 0);
    let n = 0;
    for (let d = first; d <= lastDay; d++) {
      const chance = s.perWeek / 7;
      let k = r() < chance ? 1 : 0;
      if (k && r() < 0.14) k = 2;
      for (let j = 0; j < k; j++) {
        const fb = s.fb && r() < 0.3;
        const campaign = s.campaigns.length > 1 && d >= 44 && r() < 0.5 ? s.campaigns[1] : s.campaigns[0];
        const pool = CAPTIONS[campaign];
        const thumb = s.thumbs[n % s.thumbs.length];
        const viral = r() < 0.08 ? 3 + r() * 2 : 1;
        const life = (fb ? 0.55 : 1) * (0.55 + r() * 0.9) * viral;
        const views: number[] = [];
        for (let k2 = 0; d + k2 < HELD; k2++) views.push(life * CURVE[k2] * (0.85 + r() * 0.3));
        const code = Array.from({ length: 11 }, () => ALPHA[Math.floor(r() * ALPHA.length)]).join('');
        mine.push({
          id: s.id + '-' + s.brandId.split('-')[0] + '-' + d + '-' + j,
          creatorKey: key,
          brandId: s.brandId,
          campaign,
          platform: fb ? 'facebook' : 'instagram',
          account: fb ? s.name : '@' + s.handle,
          caption: pool[Math.floor(r() * pool.length)],
          thumb,
          thumbAlt: thumb.startsWith('creators/') ? s.name + ' filming for ' + brandName : ALT[thumb],
          day: d,
          time: TIMES[Math.floor(r() * TIMES.length)],
          views,
          reachRate: 0.68 + r() * 0.2,
          likeRate: fb ? 0.016 + r() * 0.012 : 0.032 + r() * 0.026,
          commentRate: 0.0011 + r() * 0.0026,
          shareRate: 0.0018 + r() * 0.004,
          saveRate: fb ? 0.001 + r() * 0.002 : 0.004 + r() * 0.007,
          watch: 0,
          length: 0,
          url: fb
            ? 'https://www.facebook.com/' +
              s.name.toLowerCase().replace(/[^a-z]/g, '') +
              '/videos/' +
              String(Math.floor(1e14 + r() * 8.9e14))
            : 'https://www.instagram.com/reel/' + code + '/',
        });
        const length = 14 + Math.floor(r() * 46);
        const last = mine[mine.length - 1];
        last.length = length;
        last.watch = Math.round(length * (0.28 + r() * 0.32));
        n++;
      }
    }

    /* scale views so the creator's last 30 days sit at their clicks over a 0.7% to 1.3% click rate */
    const target = s.clicks / (0.007 + r() * 0.006);
    let got = 0;
    for (const p of mine) for (let d = Math.max(cur.from, p.day); d <= cur.to; d++) got += p.views[d - p.day];
    const k = (s.quiet ?? 0) >= 30 ? target / 6 / Math.max(1, got) : target / Math.max(1, got);
    for (const p of mine) p.views = p.views.map((v) => Math.round(v * k));
    posts.push(...mine);

    /* link sales follow the views a day behind, over a steady base; the last 30 days add up to the table's sales */
    const daily = new Array<number>(HELD).fill(0);
    for (const p of mine) p.views.forEach((v, i) => (daily[p.day + i] += v));
    const mean = daily.reduce((a, b) => a + b, 0) / Math.max(1, HELD - first);
    const raw = daily.map((_, d) =>
      d < first ? 0 : (0.45 + (0.55 * (daily[d - 1] ?? mean)) / Math.max(1, mean)) * (0.85 + r() * 0.3) * shape(d),
    );
    let rawCur = 0;
    for (let d = cur.from; d <= cur.to; d++) rawCur += raw[d];
    const sales = raw.map((v) => Math.round(((v * s.sales) / rawCur) * 100) / 100);
    creators.push({
      key,
      id: s.id,
      name: s.name,
      handle: '@' + s.handle,
      img: s.img,
      brandId: s.brandId,
      brandName,
      accounts,
      sales,
    });
  }
  posts.sort((a, b) => b.day - a.day);
  return { start, days, dates, brands: BRANDS, campaigns: CAMPAIGNS, creators, posts };
}

let cache: MediaData | null = null;
function data(): MediaData {
  const start = addDays(rangeToday(), -(HELD - 1));
  if (cache?.start !== start) cache = build(start);
  return cache;
}

/** Every post, creator and day held for one brand, or for every brand when brandId is left out. Returns stand-in
    data. */
export async function getMediaData(brandId?: string): Promise<MediaData> {
  const all = data();
  if (!brandId) return all;
  // the brand screens pass the brand's id; the posts are filed under its slug
  if (/^[0-9a-f-]{36}$/i.test(brandId)) brandId = (await findBrand(brandId))?.slug ?? brandId;
  return {
    ...all,
    brands: all.brands.filter((b) => b.id === brandId),
    campaigns: all.campaigns.filter((c) => c.brandId === brandId),
    creators: all.creators.filter((c) => c.brandId === brandId),
    posts: all.posts.filter((p) => p.brandId === brandId),
  };
}

/** Creators (per brand) with no post in the last `days` days (7: "didn't post this week"), for one brand or all.
    Returns stand-in data. */
export async function countDidntPost(brandId?: string, days = 7): Promise<number> {
  const d = await getMediaData(brandId);
  const from = d.days.length - days;
  const posted = new Set(d.posts.filter((p) => p.day >= from).map((p) => p.creatorKey));
  return d.creators.filter((c) => !posted.has(c.key)).length;
}

/** One creator's own posts and accounts, across every brand they post for (Creator > Media). Returns stand-in data. */
export async function getCreatorMediaData(creatorId: string): Promise<MediaData> {
  const all = data();
  const creators = all.creators.filter((c) => c.id === creatorId);
  const keys = new Set(creators.map((c) => c.key));
  const brandIds = new Set(creators.map((c) => c.brandId));
  const posts = all.posts.filter((p) => keys.has(p.creatorKey));
  const names = new Set(posts.map((p) => p.campaign));
  return {
    ...all,
    brands: all.brands.filter((b) => brandIds.has(b.id)),
    campaigns: all.campaigns.filter((c) => brandIds.has(c.brandId) && names.has(c.name)),
    creators,
    posts,
  };
}
