/* AIC Creator Platform: queries behind the creator journey: campaign pages and briefs, the Home KPI row and setup
   checklist, Instagram and Facebook connections, and reusable invite links. Campaigns, briefs, links and figures
   come from the database through the same helpers as creator.ts, so Home, Links, Campaigns and the placement
   figures agree. Only the signed-in creator's own campaigns are ever listed or opened (an admin may open any).
   Instagram and Facebook (connections, Accounts) wait for the Meta connection: until it is built, only the example
   creator has accounts, and everyone else shows as not connected. */
import 'server-only';
import { eq } from 'drizzle-orm';
import { brands, campaigns } from '@/db/schema';
import { creatorCampaignRoute, STANDIN } from '@/lib/routes';
import { db } from '@/lib/server/db';
import { productPhoto, shortDate } from '@/lib/server/display';
import { isUuid } from '@/lib/server/money/sqlx';
import { campaignRates, creatorCampaignRates } from '@/lib/server/rates';
import { getViewer, requireActor } from '@/lib/server/viewer';
import {
  creatorEnrolment,
  creatorEnrolments,
  creatorFor,
  creatorLinks,
  creatorMoneyDay,
  creatorPercentRates,
  creatorRateDay,
  creatorRuleBook,
  creatorTallyOf,
  creatorWindowFigures,
  listCreatorLinkGroups,
  priceCreatorLinks,
  type CreatorEnrolment,
  type CreatorLinkGroupView,
  type CreatorRecord,
  type CreatorTally,
} from './creator';
import { getCreatorMediaData } from './media';
import type {
  CampaignBrief,
  CreatorAccounts,
  CreatorCampaign,
  CreatorKpis,
  InviteLink,
  PlacementKind,
  SocialConnection,
} from '@/lib/types';

const round2 = (n: number) => Math.round(n * 100) / 100;
const dollars = (cents: number) => round2(cents / 100);

async function signedInCreator(key: string): Promise<CreatorRecord> {
  const c = await creatorFor(key);
  if (!c) throw new Error('no creator');
  return c;
}

/* ---- Briefs ---- */

/** the stock product photos' file sizes (public/images/products), for the Files list */
const PHOTO_SIZE: Record<string, string> = {
  'products/product-amber-dropper.jpg': '30 KB',
  'products/product-black-jar.jpg': '25 KB',
  'products/product-capsule-bottle.jpg': '35 KB',
  'products/product-frosted-jar.jpg': '40 KB',
  'products/product-serum-gift-set.jpg': '233 KB',
};

type BriefSource = Pick<
  CreatorEnrolment,
  | 'key'
  | 'campaignId'
  | 'name'
  | 'brand'
  | 'startsOn'
  | 'endsOn'
  | 'productName'
  | 'productImageKey'
  | 'brief'
  | 'dos'
  | 'donts'
  | 'deliverables'
>;

/** a campaign's dates as one line: "Oct 6 to Dec 31", or "From Nov 17" with no end date */
export function campaignDatesLine(b: Pick<CampaignBrief, 'startsOn' | 'endsOn'>): string {
  return b.endsOn ? b.startsOn + ' to ' + b.endsOn : 'From ' + b.startsOn;
}

/** The "Brief and rules" download: the campaign's brief, rules and deliverables as plain text. */
export function campaignBriefText(b: CampaignBrief): string {
  return [
    b.name + ', ' + b.brand,
    b.product.name + '. ' + campaignDatesLine(b) + '.',
    '',
    'Brief',
    b.brief,
    '',
    'Do',
    ...b.dos.map((d) => '- ' + d),
    '',
    "Don't",
    ...b.donts.map((d) => '- ' + d.replace(/^Don['’]t /, '')),
    '',
    'What to post',
    ...b.deliverables.map((d) => '- ' + d),
    '',
  ].join('\n');
}

function briefOf(e: BriefSource, rates: Record<PlacementKind, number>, retainerCents: number): CampaignBrief {
  const photo = productPhoto(e.productImageKey, e.campaignId);
  const b: CampaignBrief = {
    id: e.key,
    name: e.name,
    brand: e.brand,
    startsOn: shortDate(e.startsOn),
    endsOn: e.endsOn ? shortDate(e.endsOn) : '',
    product: { src: photo, alt: e.productName, name: e.productName },
    brief: e.brief,
    dos: e.dos,
    donts: e.donts,
    deliverables: e.deliverables,
    assets: [],
    rates,
    retainer: retainerCents > 0 ? retainerCents / 100 : undefined,
  };
  const kb = Math.max(1, Math.ceil(new TextEncoder().encode(campaignBriefText(b)).length / 1024));
  b.assets = [
    ...(PHOTO_SIZE[photo]
      ? [{ name: 'Product photo', kind: 'JPG', size: PHOTO_SIZE[photo], href: '/images/' + photo }]
      : []),
    { name: 'Brief and rules', kind: 'TXT', size: kb + ' KB', href: creatorCampaignRoute(e.key) + '/brief' },
  ];
  return b;
}

/** The brief with this creator's rates (creatorCampaignRates: their own terms included) and monthly retainer; an
    ended campaign shows what it paid on its last day. */
async function briefFor(creatorId: string, e: CreatorEnrolment): Promise<CampaignBrief> {
  const [d, book] = await Promise.all([creatorMoneyDay(), creatorRuleBook(creatorId)]);
  const day = creatorRateDay(e, d.today);
  const rates =
    day === d.today
      ? await creatorCampaignRates(creatorId, e.campaignId)
      : creatorPercentRates(book, creatorId, e, day);
  const retainer = book.retainerFor({
    creatorId,
    brandId: e.brandId,
    firstDay: day,
    activeCampaignIds: [e.campaignId],
  });
  return briefOf(e, rates, retainer.cents);
}

/** A campaign's brief with the signed-in creator's rates and retainer, for one of their own campaigns (an admin
    may read any campaign's, with its headline rates). Undefined for anything else. */
export async function getCampaignBrief(campaignId: string): Promise<CampaignBrief | undefined> {
  const v = await getViewer();
  if (v?.role === 'creator' && v.creatorId) {
    const e = await creatorEnrolment(v.creatorId, campaignId);
    return e ? briefFor(v.creatorId, e) : undefined;
  }
  if (v?.role !== 'admin' || !isUuid(campaignId)) return undefined;
  const [c] = await db()
    .select({
      campaignId: campaigns.id,
      name: campaigns.name,
      brand: brands.name,
      startsOn: campaigns.startsOn,
      endsOn: campaigns.endsOn,
      productName: campaigns.productName,
      productImageKey: campaigns.productImageKey,
      brief: campaigns.brief,
      dos: campaigns.dos,
      donts: campaigns.donts,
      deliverables: campaigns.deliverables,
      retainerCents: campaigns.retainerCents,
    })
    .from(campaigns)
    .innerJoin(brands, eq(brands.id, campaigns.brandId))
    .where(eq(campaigns.id, campaignId))
    .limit(1);
  if (!c) return undefined;
  return briefOf({ ...c, key: c.campaignId }, await campaignRates(c.campaignId), c.retainerCents);
}

/* ---- Campaigns ---- */

/** One campaign on the creator's screens; `waiting` says why a live campaign has no links yet. */
export type CreatorCampaignView = Omit<CreatorCampaign, 'links'> & {
  links: CreatorLinkGroupView['links'];
  waiting?: string;
};

const perfOf = (period: string, t: CreatorTally): NonNullable<CreatorCampaign['perf']> => ({
  period,
  clicks: t.clicks,
  orders: t.orders,
  ordersSettling: t.ordersSettling,
  sales: dollars(t.sales),
  salesSettling: dollars(t.salesSettling),
  commission: dollars(t.commission),
  commissionSettling: dollars(t.commissionSettling),
});

/** The addresses of the creator's campaigns on their screens. */
export async function listCreatorCampaignIds(creatorId: string): Promise<string[]> {
  const c = await signedInCreator(creatorId);
  return (await creatorEnrolments(c.id)).filter((e) => e.phase).map((e) => e.key);
}

/** The creator's campaigns: live, then invited, then ended, each with its brief, their links and how it is doing
    for them. Live: the 30 days to yesterday (the Home and Links figures). Ended: the whole campaign. */
export async function listCreatorCampaigns(creatorId: string): Promise<CreatorCampaignView[]> {
  const c = await signedInCreator(creatorId);
  const [d, ens, links, w, groups] = await Promise.all([
    creatorMoneyDay(),
    creatorEnrolments(c.id),
    creatorLinks(c.id),
    creatorWindowFigures(c.id),
    listCreatorLinkGroups(c.id),
  ]);
  const range = shortDate(d.from) + ' to ' + shortDate(d.to);
  const out: CreatorCampaignView[] = [];
  for (const phase of ['live', 'invited', 'ended'] as const) {
    for (const e of ens.filter((x) => x.phase === phase)) {
      const brief = await briefFor(c.id, e);
      const g = groups.find((x) => x.campaignId === e.key);
      const mine = links.filter((l) => l.campaignId === e.campaignId);
      let perf: CreatorCampaign['perf'] = null;
      if (phase === 'live') perf = perfOf('Last 30 days, ' + range, creatorTallyOf(w, new Set(mine.map((l) => l.id))));
      else if (phase === 'ended')
        perf = perfOf(
          'Whole campaign, ' + campaignDatesLine(brief),
          creatorTallyOf(await priceCreatorLinks(c.id, mine, null, d.to)),
        );
      out.push({ ...brief, status: phase, links: g?.links ?? [], waiting: g?.waiting, perf });
    }
  }
  return out;
}

/** One of the creator's campaigns, by its address on their screens (slug, or id). */
export async function getCreatorCampaign(
  creatorId: string,
  campaignId: string,
): Promise<CreatorCampaignView | undefined> {
  const c = await signedInCreator(creatorId);
  const e = await creatorEnrolment(c.id, campaignId);
  if (!e) return undefined;
  return (await listCreatorCampaigns(c.id)).find((x) => x.id === e.key);
}

/** The Home KPI row: clicks, orders, attributed sales and commission over the 30 days to yesterday, across every
    link the creator has, each with its settling part. */
export async function getCreatorKpis(creatorId: string): Promise<CreatorKpis> {
  const c = await signedInCreator(creatorId);
  const [d, w] = await Promise.all([creatorMoneyDay(), creatorWindowFigures(c.id)]);
  const t = creatorTallyOf(w);
  return {
    ...perfOf('', t),
    period: 'Last 30 days',
    range: shortDate(d.from) + ' to ' + shortDate(d.to),
  };
}

/* ---- Instagram and Facebook: these wait for the Meta connection ---- */

/** The creator's Instagram and Facebook connections. They wait for the Meta connection: the example creator keeps
    their stand-in accounts, everyone else shows as not connected (never anyone else's accounts). */
export async function listCreatorConnections(creatorId: string): Promise<SocialConnection[]> {
  const c = await signedInCreator(creatorId);
  if (c.slug !== STANDIN.creatorId)
    return [
      { platform: 'Instagram', status: 'not-connected' },
      { platform: 'Facebook', status: 'not-connected' },
    ];
  return [
    { platform: 'Instagram', status: 'connected', handle: '@imanimakes', followers: 48200, syncedAgo: '12 min ago' },
    {
      platform: 'Facebook',
      status: 'expired',
      handle: '@imanimakes',
      page: 'Imani Makes',
      followers: 12600,
      syncedAgo: 'Nov 28',
    },
  ];
}

/** Handles of creators with an expired Instagram or Facebook connection (the admin creators filter). Admins only.
    The example creators' stand-in until the Meta connection is built. */
export async function listExpiredConnectionHandles(): Promise<string[]> {
  await requireActor('admin');
  return ['@imanimakes', '@hugobellamy', '@samandmilo'];
}

/** The Home setup checklist: connect an account, join a campaign, get your links. */
export async function getCreatorSetup(
  creatorId: string,
): Promise<{ key: 'connect' | 'join' | 'links'; label: string; done: boolean; fix?: string; href: string }[]> {
  const c = await signedInCreator(creatorId);
  const [connections, groups] = await Promise.all([listCreatorConnections(c.id), listCreatorLinkGroups(c.id)]);
  const expired = connections.filter((x) => x.status === 'expired');
  const connected = connections.some((x) => x.status === 'connected');
  const live = groups.filter((g) => !g.ended);
  return [
    {
      key: 'connect',
      label: 'Connect Instagram or Facebook',
      done: connected && expired.length === 0,
      fix: expired.length ? 'Reconnect ' + expired.map((x) => x.platform).join(' and ') : undefined,
      href: '/creator/accounts',
    },
    { key: 'join', label: 'Join a campaign', done: live.length > 0, href: '/creator/campaigns' },
    { key: 'links', label: 'Get your links', done: live.some((g) => g.links.length > 0), href: '/creator/links' },
  ];
}

/** A campaign's reusable invite links, newest first. Returns stand-in data. */
export async function listInviteLinks(_campaignId: string): Promise<InviteLink[]> {
  return [
    {
      id: 'wg-7kq2',
      url: '/invite?link=wg-7kq2',
      used: 4,
      cap: 25,
      expiresOn: 'Dec 20',
      template: 'Standard: 12%, 10%, 8%',
      rates: { manychat: 12, 'link-in-bio': 10, 'facebook-bio-button': 8 },
    },
    {
      id: 'wg-r5mx',
      url: '/invite?link=wg-r5mx',
      used: 2,
      cap: 5,
      expiresOn: 'Dec 12',
      template: 'With retainer: 12%, 10%, 8%, $250 a month',
      rates: { manychat: 12, 'link-in-bio': 10, 'facebook-bio-button': 8 },
      retainer: 250,
    },
  ];
}

/** Creator > Accounts: logins, the accounts they let AIC read (with the last 30 days of views and videos from the
    media data) and their activity. These wait for the Meta connection: the example creator keeps their stand-in
    logins, everyone else has none yet (never anyone else's). */
export async function getCreatorAccounts(creatorId: string): Promise<CreatorAccounts> {
  const c = await signedInCreator(creatorId);
  if (c.slug !== STANDIN.creatorId) return { logins: [], accounts: [], activity: [] };
  const media = await getCreatorMediaData(c.slug);
  const from = media.days.length - 30;
  const sum = (platform: 'instagram' | 'facebook') => {
    let views = 0;
    let videos = 0;
    for (const p of media.posts) {
      if (p.platform !== platform) continue;
      for (let d = Math.max(from, p.day); d < p.day + p.views.length; d++) views += p.views[d - p.day] ?? 0;
      if (p.day >= from) videos++;
    }
    return { views, videos };
  };
  const ig = sum('instagram');
  const fb = sum('facebook');
  return {
    logins: [
      {
        id: 'ig-imanimakes',
        platform: 'Instagram',
        name: '@imanimakes',
        status: 'connected',
        since: 'Sep 22',
        read: '12 min ago',
      },
      {
        id: 'fb-imani',
        platform: 'Facebook',
        name: 'Imani Brooks',
        status: 'expired',
        since: 'Sep 22',
        read: 'Nov 28',
      },
    ],
    accounts: [
      {
        id: 'acc-ig',
        platform: 'Instagram',
        name: '@imanimakes',
        kind: 'Instagram account',
        loginId: 'ig-imanimakes',
        followers: 48200,
        views30: ig.views,
        videos30: ig.videos,
        live: true,
      },
      {
        id: 'acc-fb',
        platform: 'Facebook',
        name: 'Imani Makes',
        kind: 'Facebook Page',
        loginId: 'fb-imani',
        followers: 12600,
        views30: fb.views,
        videos30: fb.videos,
        live: false,
      },
    ],
    activity: [
      { date: 'Nov 28, 2026', text: 'Your Facebook login expired. Imani Makes stopped updating.', tone: 'warn' },
      { date: 'Nov 3, 2026', text: 'Imani Makes passed 12,000 followers.', tone: 'neutral' },
      { date: 'Sep 22, 2026', text: 'Facebook connected as Imani Brooks. Added the Page Imani Makes.', tone: 'good' },
      { date: 'Sep 22, 2026', text: 'Instagram connected as @imanimakes.', tone: 'good' },
    ],
  };
}
