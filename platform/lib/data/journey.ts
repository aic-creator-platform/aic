/* AIC Creator Platform: queries behind the creator journey (Lens pass): campaign pages and briefs, the Home KPI row
   and setup checklist, Instagram and Facebook connections, and reusable invite links. Each returns stand-in data;
   stage 13 swaps the bodies for database, Amazon Ads and Meta calls and keeps the signatures. Every figure agrees
   with creator.ts: the live campaign's 30 days are the Home, Links and placement figures, and an ended campaign's
   totals are its locked statements. */
import { getCampaignInvite, getCreator, listCreatorLinkGroups, listCreatorPlacementEarnings } from './creator';
import { getCreatorMediaData } from './media';
import { OVERVIEW_AOV, OVERVIEW_CREATORS } from './standins';
import type {
  CampaignBrief,
  CreatorAccounts,
  CreatorCampaign,
  CreatorKpis,
  InviteLink,
  PlacementKind,
  SocialConnection,
} from '@/lib/types';

const PLACES: PlacementKind[] = ['manychat', 'link-in-bio', 'facebook-bio-button'];
const KEY: Record<PlacementKind, 'mc' | 'lib' | 'fb'> = {
  manychat: 'mc',
  'link-in-bio': 'lib',
  'facebook-bio-button': 'fb',
};
const round2 = (n: number) => Math.round(n * 100) / 100;

/** Each campaign's brief, as the brand wrote it. Returns stand-in data. */
const BRIEFS: Record<string, Omit<CampaignBrief, 'rates' | 'retainer'>> = {
  'winter-glow': {
    id: 'winter-glow',
    name: 'Winter glow',
    brand: 'Haverly Skin',
    startsOn: 'Oct 6',
    endsOn: 'Dec 31',
    product: {
      src: 'products/product-amber-dropper.jpg',
      alt: 'Amber glass dropper bottle of Vitamin C serum',
      name: 'Vitamin C serum, 30 ml',
    },
    brief:
      'Show how the serum fits a cold-weather routine. Film in your own bathroom light, on bare skin, morning or night. One honest tip works better than a full routine.',
    dos: [
      'Show the amber bottle and the dropper up close',
      'Say what it is: a Vitamin C serum, 30 ml',
      'Use the ManyChat keyword GLOW in your caption',
      'Tag @haverlyskin and mark the post as an ad',
    ],
    donts: [
      "Don't promise results or show before and after photos",
      "Don't quote prices or codes; Amazon sets the price",
      "Don't swap links between placements",
    ],
    deliverables: [
      'Two Reels or Facebook videos a month',
      'Your link-in-bio and Facebook bio button live until Dec 31',
      'A ManyChat reply for the keyword GLOW',
    ],
    assets: [
      {
        name: 'Product photo',
        kind: 'JPG',
        size: '30 KB',
        href: '/images/products/product-amber-dropper.jpg',
      },
      { name: 'Brief and rules', kind: 'TXT', size: '1 KB', href: '/creator/campaigns/winter-glow/brief' },
    ],
  },
  'spring-reset': {
    id: 'spring-reset',
    name: 'Spring reset',
    brand: 'Northfield Naturals',
    startsOn: 'Mar 2',
    endsOn: 'Apr 30',
    product: {
      src: 'products/product-capsule-bottle.jpg',
      alt: 'Bottle of Northfield Naturals magnesium capsules',
      name: 'Magnesium capsules, 60 count',
    },
    brief:
      'A calmer evening for spring. Show where the capsules sit in your wind-down: the bottle, a glass of water, and your own words on why you take them.',
    dos: [
      'Show the label so the 60-count bottle is clear',
      'Talk about your routine in your own words',
      'Use the ManyChat keyword RESET in your caption',
      'Tag @northfieldnaturals and mark the post as an ad',
    ],
    donts: [
      "Don't make health, sleep or medical claims",
      "Don't show the capsules next to alcohol or other supplements",
      "Don't post before Mar 2",
    ],
    deliverables: [
      'Three Reels or Facebook videos across the campaign',
      'Your link-in-bio and Facebook bio button live until Apr 30',
      'A ManyChat reply for the keyword RESET',
    ],
    assets: [
      {
        name: 'Product photo',
        kind: 'JPG',
        size: '35 KB',
        href: '/images/products/product-capsule-bottle.jpg',
      },
      { name: 'Brief and rules', kind: 'TXT', size: '1 KB', href: '/creator/campaigns/spring-reset/brief' },
    ],
  },
  'summer-shine': {
    id: 'summer-shine',
    name: 'Summer shine',
    brand: 'Juniper Row Hair',
    startsOn: 'Aug 3',
    endsOn: 'Sep 27',
    product: {
      src: 'products/product-black-jar.jpg',
      alt: 'Black jar of Juniper Row shine cream',
      name: 'Shine cream, 100 ml',
    },
    brief:
      'Humid days, smooth hair. Show your hair before you style it and the finish after, in daylight, with the jar in shot.',
    dos: [
      'Show how much you use: a pea-sized amount',
      'Film the finish in daylight',
      'Tag @juniperrowhair and mark the post as an ad',
    ],
    donts: ["Don't edit or filter the finish", "Don't quote prices or codes; Amazon sets the price"],
    deliverables: [
      'Two Reels or Facebook videos a month',
      'Your link-in-bio and Facebook bio button live until Sep 27',
    ],
    assets: [
      {
        name: 'Product photo',
        kind: 'JPG',
        size: '25 KB',
        href: '/images/products/product-black-jar.jpg',
      },
      { name: 'Brief and rules', kind: 'TXT', size: '1 KB', href: '/creator/campaigns/summer-shine/brief' },
    ],
  },
};

/** Monthly retainer by campaign, where the brand pays one (Winter glow's is on the Oct and Nov statements). */
const RETAINER: Record<string, number | undefined> = { 'winter-glow': 500, 'spring-reset': 250 };

/** A campaign's brief with this creator's rates and retainer. Returns stand-in data. */
export async function getCampaignBrief(campaignId: string): Promise<CampaignBrief | undefined> {
  const b = BRIEFS[campaignId];
  if (!b) return undefined;
  const groups = await listCreatorLinkGroups('imani-brooks');
  const g = groups.find((x) => x.campaignId === campaignId);
  const rates = g
    ? (Object.fromEntries(g.links.map((l) => [l.placement, l.rate])) as Record<PlacementKind, number>)
    : (await getCampaignInvite(campaignId)).rates;
  return { ...b, rates, retainer: RETAINER[campaignId] };
}

/** The campaign ids a creator has a page for. Returns stand-in data. */
export async function listCreatorCampaignIds(_creatorId: string): Promise<string[]> {
  return ['winter-glow', 'spring-reset', 'summer-shine'];
}

/** The creator's campaigns: live, then invited, then ended, each with its brief, links and performance.
    Live: the last 30 days (the Home, Links and placement figures). Ended: the whole campaign, from its locked
    statements. Returns stand-in data. */
export async function listCreatorCampaigns(creatorId: string): Promise<CreatorCampaign[]> {
  const [groups, places, invite] = await Promise.all([
    listCreatorLinkGroups(creatorId),
    listCreatorPlacementEarnings(creatorId),
    getCampaignInvite('spring-reset'),
  ]);
  const me = OVERVIEW_CREATORS.find((c) => c.h === 'imanimakes')!;
  const out: CreatorCampaign[] = [];
  for (const g of groups) {
    const brief = (await getCampaignBrief(g.campaignId))!;
    if (!g.ended) {
      const fin = PLACES.reduce((s, p) => s + me.fin[KEY[p]], 0);
      const rep = PLACES.reduce((s, p) => s + me.rep[KEY[p]], 0);
      const finOrders = PLACES.reduce((s, p) => s + Math.round(me.fin[KEY[p]] / OVERVIEW_AOV), 0);
      const repOrders = PLACES.reduce((s, p) => s + Math.round(me.rep[KEY[p]] / OVERVIEW_AOV), 0);
      out.push({
        ...brief,
        status: 'live',
        links: g.links,
        perf: {
          period: 'Last 30 days, Nov 3 to Dec 2',
          clicks: places.reduce((s, p) => s + p.clicks, 0),
          orders: finOrders + repOrders,
          ordersSettling: repOrders,
          sales: round2(fin + rep),
          salesSettling: round2(rep),
          commission: round2(places.reduce((s, p) => s + p.commission, 0)),
          commissionSettling: round2(places.reduce((s, p) => s + p.settling, 0)),
        },
      });
    }
  }
  out.push({
    ...(await getCampaignBrief('spring-reset'))!,
    status: 'invited',
    links: PLACES.map((p) => ({ placement: p, clicks: 0, rate: invite.rates[p], url: invite.links[p] })),
    perf: null,
  });
  for (const g of groups) {
    if (!g.ended) continue;
    /* Summer shine: the Aug and Sep statements (sales bases $6,781.50, commission $712.30), all final */
    out.push({
      ...(await getCampaignBrief(g.campaignId))!,
      status: 'ended',
      links: g.links,
      perf: {
        period: 'Whole campaign, Aug 3 to Sep 27',
        clicks: 2236,
        orders: 137,
        ordersSettling: 0,
        sales: 6781.5,
        salesSettling: 0,
        commission: 712.3,
        commissionSettling: 0,
      },
    });
  }
  return out;
}

/** One of the creator's campaigns. Returns stand-in data. */
export async function getCreatorCampaign(creatorId: string, campaignId: string): Promise<CreatorCampaign | undefined> {
  return (await listCreatorCampaigns(creatorId)).find((c) => c.id === campaignId);
}

/** The Home KPI row: clicks, orders, attributed sales and commission over the last 30 days. Returns stand-in data. */
export async function getCreatorKpis(creatorId: string): Promise<CreatorKpis> {
  const live = (await listCreatorCampaigns(creatorId)).filter((c) => c.status === 'live' && c.perf);
  const sum = (f: (p: NonNullable<CreatorCampaign['perf']>) => number) =>
    round2(live.reduce((s, c) => s + f(c.perf!), 0));
  return {
    period: 'Last 30 days',
    range: 'Nov 3 to Dec 2',
    clicks: sum((p) => p.clicks),
    orders: sum((p) => p.orders),
    ordersSettling: sum((p) => p.ordersSettling),
    sales: sum((p) => p.sales),
    salesSettling: sum((p) => p.salesSettling),
    commission: sum((p) => p.commission),
    commissionSettling: sum((p) => p.commissionSettling),
  };
}

/** The creator's Instagram and Facebook connections. Imani's Facebook login lapsed on Nov 28. Returns stand-in data. */
export async function listCreatorConnections(_creatorId: string): Promise<SocialConnection[]> {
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

/** Handles of creators with an expired Instagram or Facebook connection (the admin creators filter). Returns stand-in data. */
export async function listExpiredConnectionHandles(): Promise<string[]> {
  return ['@imanimakes', '@hugobellamy', '@samandmilo'];
}

/** The Home setup checklist: connect an account, join a campaign, get your links. Returns stand-in data. */
export async function getCreatorSetup(
  creatorId: string,
): Promise<{ key: 'connect' | 'join' | 'links'; label: string; done: boolean; fix?: string; href: string }[]> {
  const [connections, groups, me] = await Promise.all([
    listCreatorConnections(creatorId),
    listCreatorLinkGroups(creatorId),
    getCreator(creatorId),
  ]);
  const expired = connections.filter((c) => c.status === 'expired');
  const connected = connections.some((c) => c.status === 'connected');
  const live = groups.filter((g) => !g.ended);
  return [
    {
      key: 'connect',
      label: 'Connect Instagram or Facebook',
      done: connected && expired.length === 0,
      fix: expired.length ? 'Reconnect ' + expired.map((c) => c.platform).join(' and ') : undefined,
      href: '/creator/accounts',
    },
    { key: 'join', label: 'Join a campaign', done: live.length > 0, href: '/creator/campaigns' },
    {
      key: 'links',
      label: 'Get your links',
      done: live.some((g) => g.links.length > 0) && !!me,
      href: '/creator/links',
    },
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
    media data) and their activity. Returns stand-in data; stage 13 reads the Meta logins. */
export async function getCreatorAccounts(creatorId: string): Promise<CreatorAccounts> {
  const media = await getCreatorMediaData(creatorId);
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
