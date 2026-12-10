/* AIC Creator Platform: the media layer's shapes and sums (Media statistics, posting calendar, video drawer).
   Pure functions, safe on the server and the client. lib/data/media.ts supplies the posts; the screens only filter,
   sum and place them here. Days are indexes into MediaData.days (0 is the first day held, the last is today). */

export type MediaPlatform = 'instagram' | 'facebook';
export const PLATFORM_LABEL: Record<MediaPlatform, string> = { instagram: 'Instagram', facebook: 'Facebook' };

export type MediaAccount = { platform: MediaPlatform; handle: string };

/** one creator's work for one brand; a creator who posts for two brands has two of these */
export type MediaCreator = {
  key: string;
  id: string;
  name: string;
  handle: string;
  /** square portrait under public/images, when the creator has one */
  img?: string;
  brandId: string;
  brandName: string;
  accounts: MediaAccount[];
  /** sales from this creator's tracking links for this brand, one figure per day held */
  sales: number[];
};

export type MediaPost = {
  id: string;
  creatorKey: string;
  brandId: string;
  campaign: string;
  platform: MediaPlatform;
  account: string;
  caption: string;
  thumb: string;
  thumbAlt: string;
  /** the day it was posted */
  day: number;
  time: string;
  /** views gained each day from the posting day to today */
  views: number[];
  reachRate: number;
  likeRate: number;
  commentRate: number;
  shareRate: number;
  saveRate: number;
  /** average watch time and the video's length, in seconds */
  watch: number;
  length: number;
  url: string;
};

export type MediaData = {
  /** the first day held, as an ISO date */
  start: string;
  days: string[];
  /** the same days with their year, for posted dates: "Nov 14, 2026" */
  dates: string[];
  brands: { id: string; name: string }[];
  campaigns: { name: string; brandId: string }[];
  creators: MediaCreator[];
  posts: MediaPost[];
};

export type Span = { from: number; to: number };

export type MediaFilter = { brandId: string; campaign: string; creatorKey: string; platform: '' | MediaPlatform };

/** the last n days held, and the n days before them */
export function spans(total: number, n: number): { cur: Span; prev: Span } {
  return { cur: { from: total - n, to: total - 1 }, prev: { from: total - 2 * n, to: total - n - 1 } };
}

export function viewsIn(p: MediaPost, s: Span): number {
  let v = 0;
  for (let d = Math.max(s.from, p.day); d <= s.to; d++) v += p.views[d - p.day] ?? 0;
  return v;
}

export function totalViews(p: MediaPost): number {
  return p.views.reduce((a, b) => a + b, 0);
}

export function salesIn(c: MediaCreator, s: Span): number {
  let v = 0;
  for (let d = Math.max(0, s.from); d <= s.to; d++) v += c.sales[d] ?? 0;
  return v;
}

/** sales from the creator's links on the posting day and the 6 days after (fewer when the post is newer) */
export function salesAfter(p: MediaPost, c: MediaCreator | undefined): { sales: number; days: number } {
  if (!c) return { sales: 0, days: 0 };
  const last = Math.min(p.day + 6, c.sales.length - 1);
  return { sales: salesIn(c, { from: p.day, to: last }), days: last - p.day + 1 };
}

export function matches(p: MediaPost, f: MediaFilter): boolean {
  return (
    (!f.brandId || p.brandId === f.brandId) &&
    (!f.campaign || p.campaign === f.campaign) &&
    (!f.creatorKey || p.creatorKey === f.creatorKey) &&
    (!f.platform || p.platform === f.platform)
  );
}

export function creatorMatches(c: MediaCreator, f: MediaFilter): boolean {
  return (!f.brandId || c.brandId === f.brandId) && (!f.creatorKey || c.key === f.creatorKey);
}

export type MediaTotals = {
  views: number;
  likes: number;
  comments: number;
  posts: number;
  sales: number;
  /** sales per 1,000 views, or null under 1,000 views */
  per1k: number | null;
};

/** Views, likes and comments gained in the span by the posts that match; posts made in it; and the matching
    creators' link sales in it. A campaign or platform filter splits each creator's sales by their share of views. */
export function totals(data: MediaData, f: MediaFilter, s: Span): MediaTotals {
  let views = 0;
  let likes = 0;
  let comments = 0;
  let posts = 0;
  const seen = new Map<string, number>();
  const all = new Map<string, number>();
  for (const p of data.posts) {
    const v = viewsIn(p, s);
    if (creatorMatches({ brandId: p.brandId, key: p.creatorKey } as MediaCreator, f))
      all.set(p.creatorKey, (all.get(p.creatorKey) ?? 0) + v);
    if (!matches(p, f)) continue;
    views += v;
    likes += v * p.likeRate;
    comments += v * p.commentRate;
    if (p.day >= s.from && p.day <= s.to) posts++;
    seen.set(p.creatorKey, (seen.get(p.creatorKey) ?? 0) + v);
  }
  const split = !!(f.campaign || f.platform);
  let sales = 0;
  for (const c of data.creators) {
    if (!creatorMatches(c, f)) continue;
    const cs = salesIn(c, s);
    if (!split) sales += cs;
    else {
      const a = all.get(c.key) ?? 0;
      sales += a > 0 ? (cs * (seen.get(c.key) ?? 0)) / a : 0;
    }
  }
  return {
    views,
    likes: Math.round(likes),
    comments: Math.round(comments),
    posts,
    sales,
    per1k: views >= 1000 ? (sales / views) * 1000 : null,
  };
}

/** views gained and posts made on each day of the span, by the posts that match */
export function perDay(data: MediaData, f: MediaFilter, s: Span): { views: number[]; posts: number[] } {
  const n = s.to - s.from + 1;
  const views = new Array<number>(n).fill(0);
  const posts = new Array<number>(n).fill(0);
  for (const p of data.posts) {
    if (!matches(p, f)) continue;
    if (p.day >= s.from && p.day <= s.to) posts[p.day - s.from]++;
    for (let d = Math.max(s.from, p.day); d <= s.to; d++) views[d - s.from] += p.views[d - p.day] ?? 0;
  }
  return { views, posts };
}

/** a post's views from its posting day on (the drawer's small chart) */
export function postDays(p: MediaPost, days: string[]): { labels: string[]; views: number[] } {
  return { labels: days.slice(p.day, p.day + p.views.length), views: p.views };
}

export type CalendarRow = {
  creator: MediaCreator;
  /** posts on each day of the span */
  cells: number[];
  daysPosted: number;
  views: number;
  /** the day of the latest post up to the end of the span, or -1 */
  last: number;
};

export function calendar(data: MediaData, f: MediaFilter, s: Span): CalendarRow[] {
  const n = s.to - s.from + 1;
  const rows = new Map<string, CalendarRow>();
  for (const c of data.creators) {
    if (!creatorMatches(c, f)) continue;
    rows.set(c.key, { creator: c, cells: new Array<number>(n).fill(0), daysPosted: 0, views: 0, last: -1 });
  }
  for (const p of data.posts) {
    const r = rows.get(p.creatorKey);
    if (!r || (f.campaign && p.campaign !== f.campaign) || (f.platform && p.platform !== f.platform)) continue;
    r.views += viewsIn(p, s);
    if (p.day <= s.to && p.day > r.last) r.last = p.day;
    if (p.day >= s.from && p.day <= s.to) r.cells[p.day - s.from]++;
  }
  const out = [...rows.values()];
  for (const r of out) r.daysPosted = r.cells.filter((x) => x > 0).length;
  /* the ones who didn't post first, then the fewest days posted, as a check list reads */
  return out.sort((a, b) => a.daysPosted - b.daysPosted || a.views - b.views);
}

export type RankRow = { creator: MediaCreator; views: number; sales: number; per1k: number | null; share: number };

export function ranking(data: MediaData, f: MediaFilter, s: Span): RankRow[] {
  const rows: RankRow[] = [];
  let all = 0;
  for (const c of data.creators) {
    if (!creatorMatches(c, f)) continue;
    const t = totals(data, { ...f, creatorKey: c.key }, s);
    all += t.views;
    rows.push({ creator: c, views: t.views, sales: t.sales, per1k: t.views >= 5000 ? t.per1k : null, share: 0 });
  }
  for (const r of rows) r.share = all > 0 ? r.views / all : 0;
  return rows;
}

/** 1,234 to "1.2K", 1,234,567 to "1.23M" */
export function compact(n: number): string {
  const v = Math.round(n);
  if (v < 1000) return String(v);
  if (v < 1e6) return trim((v / 1e3).toFixed(v < 1e4 ? 1 : v < 1e5 ? 1 : 0)) + 'K';
  return trim((v / 1e6).toFixed(2)) + 'M';
}

function trim(s: string): string {
  return s.includes('.') ? s.replace(/\.?0+$/, '') : s;
}

/** 14 to "0:14", 75 to "1:15" */
export function clock(sec: number): string {
  const s = Math.round(sec);
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
}

/** a change as "+12.4%" or "−3.1%", or null when there is nothing to compare with */
export function change(cur: number, prev: number): number | null {
  if (!prev) return null;
  return ((cur - prev) / prev) * 100;
}

/* ---- Creator > Media: the statistic tiles (pick up to four, as in Lens) ---- */
export type Stat = 'views' | 'likes' | 'comments' | 'reach' | 'shares' | 'saves' | 'posts';
export const STATS: { key: Stat; label: string; group: string; unit: string }[] = [
  { key: 'views', label: 'Views', group: 'Reach', unit: 'views' },
  { key: 'reach', label: 'Accounts reached', group: 'Reach', unit: 'accounts reached' },
  { key: 'likes', label: 'Likes', group: 'Engagement', unit: 'likes' },
  { key: 'comments', label: 'Comments', group: 'Engagement', unit: 'comments' },
  { key: 'shares', label: 'Shares', group: 'Engagement', unit: 'shares' },
  { key: 'saves', label: 'Saves', group: 'Engagement', unit: 'saves' },
  { key: 'posts', label: 'Videos posted', group: 'Posting', unit: 'videos' },
];

const RATE: Record<Exclude<Stat, 'views' | 'posts'>, keyof MediaPost> = {
  reach: 'reachRate',
  likes: 'likeRate',
  comments: 'commentRate',
  shares: 'shareRate',
  saves: 'saveRate',
};

/** one statistic gained on each day of the span, by the posts that match */
export function statPerDay(data: MediaData, f: MediaFilter, s: Span, stat: Stat): number[] {
  const n = s.to - s.from + 1;
  const out = new Array<number>(n).fill(0);
  for (const p of data.posts) {
    if (!matches(p, f)) continue;
    if (stat === 'posts') {
      if (p.day >= s.from && p.day <= s.to) out[p.day - s.from]++;
      continue;
    }
    const rate = stat === 'views' ? 1 : (p[RATE[stat]] as number);
    for (let d = Math.max(s.from, p.day); d <= s.to; d++) out[d - s.from] += (p.views[d - p.day] ?? 0) * rate;
  }
  return out.map((v) => Math.round(v));
}

export function statTotal(data: MediaData, f: MediaFilter, s: Span, stat: Stat): number {
  return statPerDay(data, f, s, stat).reduce((a, b) => a + b, 0);
}

/* ---- Sending a large media set to the browser (2,000 creators) ----
   Totals, the chart, the calendar, the ranking and sorting need only each post's numbers. A large set travels
   packed: each post as a short tuple, its creator and campaign as indexes into lists sent once. Its words and
   pictures (caption, thumbnail, link, posting time) are fetched for the posts on screen only (loadMediaDetails),
   so the page stays small however many posts the brand has. A small set travels whole, as before. */

/** shown when Meta gave no thumbnail, and while a packed post's own is on its way */
export const NO_THUMB = 'footer/phone-tripod-living-room.jpg';

/** past this many posts a set travels packed */
export const PACK_AT = 1500;

/** [id, creator index, campaign index (-1: none), 0 Instagram / 1 Facebook, day, views per day, like rate,
    comment rate, watch seconds, length seconds] */
export type PackedPost = [string, number, number, 0 | 1, number, number[], number, number, number, number];

export type PackedMedia = Omit<MediaData, 'posts'> & {
  packed: { campaigns: string[]; posts: PackedPost[] };
};

/** the half of a post fetched for the posts on screen */
export type MediaDetails = Pick<
  MediaPost,
  'account' | 'caption' | 'thumb' | 'thumbAlt' | 'time' | 'reachRate' | 'shareRate' | 'saveRate' | 'url'
>;

const r5 = (n: number) => Math.round(n * 1e5) / 1e5;

export function packMedia(d: MediaData): MediaData | PackedMedia {
  if (d.posts.length <= PACK_AT) return d;
  const keyIndex = new Map(d.creators.map((c, i) => [c.key, i]));
  const campaigns: string[] = [];
  const campaignIndex = new Map<string, number>();
  const posts: PackedPost[] = d.posts.map((p) => {
    let ci = -1;
    if (p.campaign) {
      ci = campaignIndex.get(p.campaign) ?? -1;
      if (ci < 0) {
        ci = campaigns.push(p.campaign) - 1;
        campaignIndex.set(p.campaign, ci);
      }
    }
    return [
      p.id,
      keyIndex.get(p.creatorKey) ?? -1,
      ci,
      p.platform === 'facebook' ? 1 : 0,
      p.day,
      p.views,
      r5(p.likeRate),
      r5(p.commentRate),
      p.watch,
      p.length,
    ];
  });
  const { posts: _all, ...rest } = d;
  void _all;
  return { ...rest, packed: { campaigns, posts } };
}

export const isPacked = (d: MediaData | PackedMedia): d is PackedMedia => 'packed' in d;

/** the set as the screens use it; a packed post's words and pictures are blank until its details arrive */
export function unpackMedia(d: MediaData | PackedMedia): MediaData {
  if (!isPacked(d)) return d;
  const posts: MediaPost[] = d.packed.posts.map(
    ([id, ci, ki, pf, day, views, likeRate, commentRate, watch, length]) => {
      const c = d.creators[ci];
      return {
        id,
        creatorKey: c?.key ?? '',
        brandId: c?.brandId ?? '',
        campaign: ki >= 0 ? d.packed.campaigns[ki] : '',
        platform: pf ? 'facebook' : 'instagram',
        account: '',
        caption: '',
        thumb: NO_THUMB,
        thumbAlt: '',
        day,
        time: '',
        views,
        reachRate: 0,
        likeRate,
        commentRate,
        shareRate: 0,
        saveRate: 0,
        watch,
        length,
        url: '',
      };
    },
  );
  const { packed: _p, ...rest } = d;
  void _p;
  return { ...rest, posts };
}
