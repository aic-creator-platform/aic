/* AIC Creator Platform: made-up Instagram and Facebook data, the same on every run, for META_MODE=mock and for the
   development seed (db/seed/mock-meta.ts). Pure functions with no server imports, so the seed (tsx) and the mock
   Meta client share one source.

   - mockAccountsFor(creator): the Instagram professional account a creator signs in with, and for some creators the
     Facebook Page they manage. Ids are numeric strings, as Meta's are.
   - mockPosts(account): the videos posted on that account over the last `days` days, each with its lifetime totals
     as read on every day from the posting day to `today` (never going down), the way the daily sync stores them.
     Views follow a launch curve (most in the first days, a long tail after), with the odd post that takes off.
     Captions talk about the campaigns the creator is on, when the caller names them.
   Thumbnails are images from the site's image manifest, so the demo looks like the designed screens. */

/** the share of a post's lifetime views gained on each day after posting (the first 60 days) */
const CURVE = (() => {
  const w = [0.27, 0.2, 0.13, 0.09, 0.065];
  while (w.length < 60) w.push(w[w.length - 1] * 0.82);
  return w;
})();

const P = {
  amber: 'products/product-amber-dropper.jpg',
  black: 'products/product-black-jar.jpg',
  frosted: 'products/product-frosted-jar.jpg',
  gift: 'products/product-serum-gift-set.jpg',
  capsule: 'products/product-capsule-bottle.jpg',
  tripod: 'footer/phone-tripod-living-room.jpg',
};

/** the creators who have their own photos in the image manifest, by Instagram username */
const OWN_PHOTO: Record<string, string> = {
  imanimakes: 'creators/creator-gimbal-grey.jpg',
  sadiequinn: 'creators/creator-red-hair-beanie.jpg',
  marcuswebb: 'creators/creator-hand-chin-teal.jpg',
  'ana.ferreira': 'creators/creator-curls-outdoor.jpg',
  'theo.lindq': 'creators/creator-glasses-green-tee.jpg',
  priyaraman: 'creators/creator-long-hair-park.jpg',
  jadeokafor: 'creators/creator-ring-light-phone.jpg',
  lenamorales: 'creators/creator-phone-call-cream.jpg',
};

/** captions for the campaigns the screens were designed around; any other campaign gets the general ones */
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

/** for campaigns without their own captions; {brand} is the brand's name */
const GENERAL = [
  'Two weeks with {brand}, honest update',
  'What I actually use every day, ft. {brand}',
  'Unboxing my {brand} order',
  'Answering your questions about {brand}',
  'Get ready with me, {brand} edition',
  'The {brand} pick I keep reaching for',
  'Is {brand} worth it? My take',
];

const PLAIN = [
  'Get ready with me',
  'A slow Sunday reset',
  'What I use every morning',
  'Answering your questions',
  'Small changes that helped this month',
];

const ALPHA = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789_';

/** FNV-1a: a stable 32-bit number from a string */
function hash(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** mulberry32: a small random source that gives the same numbers for the same seed */
function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** a numeric id of `len` digits starting with `prefix`, as Meta's ids look */
function numericId(prefix: string, seed: string, len: number): string {
  const r = rng(hash(seed));
  let out = prefix;
  while (out.length < len) out += String(Math.floor(r() * 10));
  return out;
}

/** followers for an Instagram account id: most between 3K and 60K, a few far larger */
function followersFor(externalId: string): number {
  if (DESIGNED[externalId]) return DESIGNED[externalId];
  const r = rng(hash('followers:' + externalId));
  const base = Math.exp(Math.log(3000) + r() * (Math.log(60000) - Math.log(3000)));
  const big = r() < 0.08 ? 3 + r() * 4 : 1;
  return Math.round((base * big) / 10) * 10;
}

/** a Facebook Page has about a third of an Instagram account's following */
function pageFollowersFor(externalId: string): number {
  if (DESIGNED[externalId]) return DESIGNED[externalId];
  return Math.round((followersFor(externalId) * 0.35) / 10) * 10;
}

const igIdOf = (slug: string) => numericId('1784', 'ig:' + slug, 17);
const pageIdOf = (slug: string) => numericId('10', 'page:' + slug, 15);

/** Imani's accounts carry the followers the screens were designed with */
const DESIGNED: Record<string, number> = { [igIdOf('imani-brooks')]: 48200, [pageIdOf('imani-brooks')]: 12600 };

function addDays(iso: string, n: number): string {
  const d = new Date(iso + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

export type MockAccounts = {
  instagram: { externalId: string; username: string; name: string; followers: number };
  facebookPage: { externalId: string; name: string; followers: number } | null;
};

/** The Instagram account a creator signs in with and, for about a third of creators (always Imani, as designed),
    the Facebook Page they manage. */
export function mockAccountsFor(c: { slug: string; name: string; handle: string | null }): MockAccounts {
  const username = (c.handle || c.slug.replace(/-/g, '')).replace(/^@/, '').toLowerCase();
  const igId = igIdOf(c.slug);
  const withPage = c.slug === 'imani-brooks' || hash('page:' + c.slug) % 3 === 0;
  const pageId = pageIdOf(c.slug);
  return {
    instagram: { externalId: igId, username, name: c.name, followers: followersFor(igId) },
    facebookPage: withPage
      ? {
          externalId: pageId,
          name: c.slug === 'imani-brooks' ? 'Imani Makes' : c.name,
          followers: pageFollowersFor(pageId),
        }
      : null,
  };
}

export type MockDay = {
  day: string;
  views: number;
  reach: number;
  likes: number;
  comments: number;
  shares: number;
  saves: number;
  avgWatchMs: number;
};

export type MockPost = {
  externalId: string;
  mediaType: 'REELS' | 'VIDEO';
  caption: string;
  permalink: string;
  /** an image key in the site's image manifest */
  thumbnail: string;
  /** ISO timestamp */
  postedAt: string;
  lengthSec: number;
  /** lifetime totals as of each day, from the posting day to `today`, never going down */
  daily: MockDay[];
  /** the campaign the caption is about, when the caller named the creator's campaigns */
  campaign?: string;
};

/** Every video on one account over the `days` days up to `today`. `campaigns`, when given, are the campaigns the
    creator is on (with their brands): each post is about one of them, and its caption says so.
    A post depends only on its account and its calendar day, never on `today`: the same post keeps its id and its
    figures from one day's call to the next, the way Meta's do, and only gains new days at the end. */
export function mockPosts(input: {
  platform: 'instagram' | 'facebook';
  externalId: string;
  handle: string;
  today: string;
  days: number;
  campaigns?: { name: string; brand: string }[];
}): MockPost[] {
  const { platform, externalId, today, days } = input;
  const handle = input.handle.replace(/^@/, '');
  const fb = platform === 'facebook';
  const acc = rng(hash(platform + ':' + externalId));
  const followers = fb ? pageFollowersFor(externalId) : followersFor(externalId);
  const perWeek = fb ? 0.6 + acc() * 1.1 : 1.3 + acc() * 3;
  const own = OWN_PHOTO[handle];
  const products = [P.amber, P.black, P.frosted, P.gift, P.capsule, P.tripod];
  const thumbs = own ? [own, products[hash(handle) % products.length], P.tripod] : products;
  const campaigns = input.campaigns?.length ? input.campaigns : null;
  const first = addDays(today, -(days - 1));
  const epochDay = (iso: string) => Math.floor(Date.parse(iso + 'T00:00:00Z') / 86_400_000);

  const out: MockPost[] = [];
  for (let d = 0; d < days; d++) {
    const day = addDays(first, d);
    // about one week in five the creator takes a break, so "didn't post this week" has someone in it
    if (hash(externalId + ':week:' + Math.floor(epochDay(day) / 7)) % 5 === 0) continue;
    const r = rng(hash(platform + ':' + externalId + ':' + day));
    let k = r() < perWeek / 7 ? 1 : 0;
    if (k && r() < 0.14) k = 2;
    for (let j = 0; j < k; j++) {
      // the campaign and caption draw from their own source, so naming the campaigns or not never changes a post's
      // figures (the seed names them, the mock sync may not)
      const words = rng(hash('caption:' + platform + ':' + externalId + ':' + day + ':' + j));
      const camp = campaigns ? campaigns[Math.floor(words() * campaigns.length)] : null;
      const pool = camp ? (CAPTIONS[camp.name] ?? GENERAL) : PLAIN;
      const caption = pool[Math.floor(words() * pool.length)].replace('{brand}', camp?.brand ?? '');
      const thumbnail = thumbs[(epochDay(day) + j) % thumbs.length];
      const viral = r() < 0.08 ? 3 + r() * 2 : 1;
      const lifetime = followers * (0.35 + r() * 0.9) * viral;
      const reachRate = 0.68 + r() * 0.2;
      const likeRate = fb ? 0.016 + r() * 0.012 : 0.032 + r() * 0.026;
      const commentRate = 0.0011 + r() * 0.0026;
      const shareRate = 0.0018 + r() * 0.004;
      const saveRate = fb ? 0.001 + r() * 0.002 : 0.004 + r() * 0.007;
      const lengthSec = 14 + Math.floor(r() * 46);
      const watchMs = Math.round(lengthSec * (0.28 + r() * 0.32) * 1000);
      // local posting times between 7am and 9pm, written as UTC for a creator five hours behind
      const minutes = 7 * 60 + Math.floor(r() * 14 * 60);
      const postedAt = new Date(Date.parse(day + 'T00:00:00Z') + (minutes + 300) * 60_000).toISOString();
      const id = numericId(fb ? '1' : '18', 'post:' + platform + ':' + externalId + ':' + day + ':' + j, fb ? 16 : 17);
      const code = Array.from({ length: 11 }, () => ALPHA[Math.floor(r() * ALPHA.length)]).join('');

      const noise = rng(hash('views:' + id));
      const daily: MockDay[] = [];
      let views = 0;
      for (let a = 0; d + a < days; a++) {
        views += lifetime * (CURVE[a] ?? 0) * (0.85 + noise() * 0.3);
        const v = Math.round(views);
        daily.push({
          day: addDays(day, a),
          views: v,
          reach: Math.round(v * reachRate),
          likes: Math.round(v * likeRate),
          comments: Math.round(v * commentRate),
          shares: Math.round(v * shareRate),
          saves: Math.round(v * saveRate),
          avgWatchMs: watchMs,
        });
      }
      out.push({
        externalId: id,
        mediaType: fb ? 'VIDEO' : 'REELS',
        caption,
        permalink: fb
          ? 'https://www.facebook.com/' + handle.replace(/[^a-z0-9.]/gi, '') + '/videos/' + id
          : 'https://www.instagram.com/reel/' + code + '/',
        thumbnail,
        postedAt,
        lengthSec,
        daily,
        ...(camp ? { campaign: camp.name } : {}),
      });
    }
  }
  return out;
}
