/* AIC Creator Platform: queries behind the app chrome (sidebar, top bar, search, notifications, account) for each
   role. Each returns stand-in data (stage 12), mostly assembled from the other query functions so the chrome and the
   screens agree; stage 13 swaps the bodies for database calls and the signed-in user's session. */
import { getBrand, getSearchIndex, listCampaignDetails } from './brand';
import { getCreator, listCreatorInvites, listCreatorLinkGroups } from './creator';
import {
  countAllTrackingLinks,
  getAdminOverview,
  getCreatorCounts,
  listAllCampaigns,
  listApplications,
  listBrands,
} from './admin';
import { getReportingPeriod } from './public';
import { STANDIN_ACCOUNT } from './accounts';
import { ROUTES, creatorCampaignRoute } from '@/lib/routes';
import { column, countBy } from '@/lib/tables';
import type {
  AdminChromeData,
  BrandChromeData,
  ChromeNote,
  CreatorChromeData,
  SearchIndex,
  SuggestGroup,
} from '@/lib/types';

/** suggested results: named items from the role's search index, so a suggestion and a search hit are the same row */
function suggest(index: SearchIndex, groups: { label: string; group: string; titles: string[] }[]): SuggestGroup[] {
  return groups.map((g) => ({
    label: g.label,
    items: g.titles.map((t) => index.items.find((i) => i.group === g.group && i.title === t)!),
  }));
}

const slug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-');

/** Notifications for a role, newest first. Returns stand-in data. */
export async function listNotifications(role: 'admin' | 'brand' | 'creator'): Promise<ChromeNote[]> {
  const r = ROUTES;
  return {
    admin: [
      {
        title: 'Celia Bramwell applied',
        body: 'Instagram 31.4K, Facebook 12.9K. Shares links in ManyChat and link-in-bio.',
        href: r.adminApplications,
        unread: true,
      },
      {
        title: "Imani Brooks's Facebook connection expired",
        body: 'Her followers and posts stopped updating on Nov 28. She has been asked to reconnect.',
        href: r.adminCreator,
        unread: true,
      },
      {
        title: "Copperleaf Kitchen's sync failed",
        body: 'Failed at 8:12. Figures are from the last good sync, at 7:12.',
        href: r.adminSync,
        unread: true,
      },
      {
        title: '9 October statements are ready to lock',
        body: 'All 9 are approved, $4,418.25 in total.',
        href: r.adminStatements + '?month=2026-10&status=Approved',
        unread: false,
      },
    ],
    brand: [
      {
        title: 'Imani Brooks joined Winter glow',
        body: 'Her ManyChat, link-in-bio and Facebook bio button links are live.',
        href: r.brandCreators + '#imanimakes',
        unread: true,
      },
      {
        title: 'Your weekly report is in',
        body: '$12,848.91 in final sales from creators, Nov 10 to Nov 16. Top creator: Imani Brooks, $2,490.87.',
        href: r.brandReports,
        unread: true,
      },
      {
        title: 'Haverly Skin is connected',
        body: 'Haverly Skin, seller, Amazon.com. Sales sync from Amazon on their own.',
        href: r.brandSettings,
        unread: false,
      },
    ],
    creator: [
      {
        title: 'Reconnect your Facebook Page',
        body: 'Your Facebook login expired on Nov 28, so your followers stopped updating. It takes under a minute.',
        href: r.creatorAccounts,
        unread: true,
      },
      {
        title: 'Purchase attributed to your ManyChat link',
        body: 'Vitamin C serum, 2 units. $6.96 commission, settling, day 3 of 14.',
        href: r.creator,
        unread: true,
      },
      {
        title: 'Northfield Naturals invited you',
        body: 'Spring reset: 10% on ManyChat, 8% on link-in-bio and 6% on your Facebook bio button.',
        href: r.invite,
        unread: true,
      },
      {
        title: 'Your October statement is locked',
        body: '$1,186.40, including a −$22.40 refund adjustment. Locked Nov 18.',
        href: r.creatorStatements,
        unread: false,
      },
    ],
  }[role];
}

/** The admin chrome: the signed-in admin, the brand switcher, sidebar counts, sync state, search suggestions. Returns stand-in data. */
export async function getAdminChrome(): Promise<AdminChromeData> {
  const [brands, creators, applications, campaigns, links, overview, index, notes] = await Promise.all([
    listBrands(),
    getCreatorCounts(),
    listApplications(),
    listAllCampaigns(),
    countAllTrackingLinks(),
    getAdminOverview(),
    getSearchIndex('admin'),
    listNotifications('admin'),
  ]);
  const apps = countBy(applications, 'Status');
  return {
    /* the stand-in signed-in admin (lib/data/accounts.ts); the chrome shows the real one from the session */
    me: {
      name: STANDIN_ACCOUNT.admin.name,
      sub: STANDIN_ACCOUNT.admin.email,
      initials: STANDIN_ACCOUNT.admin.initials,
    },
    brands: column(brands, 'Brand')
      .slice()
      .sort()
      .map((name) => ({
        name,
        href: name === 'Haverly Skin' ? ROUTES.adminBrand : ROUTES.adminBrands + '#' + slug(name),
      })),
    campaigns: campaigns.rows.map((r) => ({
      name: r[0],
      brand: r[1],
      status: r[7],
      href:
        r[1] === 'Haverly Skin'
          ? ROUTES.brandCampaigns + '?as=admin#' + slug(r[0])
          : ROUTES.adminCampaigns + '#' + slug(r[0]),
    })),
    counts: {
      brands: brands.rows.length,
      creators: creators.all,
      applications: (apps['New'] || 0) + (apps['Under review'] || 0),
      campaigns: campaigns.rows.length,
      links,
    },
    failedSyncs: overview.action.failedSyncs,
    syncedAgo: overview.synced[0].ago,
    suggest: suggest(index, [
      { label: 'Brands', group: 'Brands', titles: ['Haverly Skin', 'Northfield Naturals', 'Copperleaf Kitchen'] },
      { label: 'Creators', group: 'Creators', titles: ['Imani Brooks', 'Rafe Donnelly', 'Sadie Quinn'] },
    ]),
    notes,
  };
}

/** The brand chrome: workspace, counts, campaigns, sync, search suggestions, the signed-in brand user. Returns stand-in data. */
export async function getBrandChrome(brandId: string): Promise<BrandChromeData> {
  const [brand, campaigns, index, notes, period] = await Promise.all([
    getBrand(brandId),
    listCampaignDetails(brandId),
    getSearchIndex('brand'),
    listNotifications('brand'),
    getReportingPeriod(),
  ]);
  return {
    brand: { name: brand.name, initials: brand.initials },
    counts: { campaigns: campaigns.length, creators: brand.creatorCount, links: brand.linkCount },
    campaigns: campaigns.map((c) => ({ id: c.id, name: c.name, creators: c.creators, endsOn: c.endsOn })),
    syncedAgo: brand.lastSyncAgo,
    suggest: suggest(index, [
      { label: 'Campaigns', group: 'Campaigns', titles: campaigns.map((c) => c.name) },
      { label: 'Top creators', group: 'Creators', titles: ['Imani Brooks', 'Sadie Quinn', 'Marcus Webb'] },
    ]),
    notes,
    /* the stand-in signed-in brand user (lib/data/accounts.ts); the chrome shows the real one from the session */
    me: { name: STANDIN_ACCOUNT.brand.name, sub: brand.name, initials: STANDIN_ACCOUNT.brand.initials },
    days: period.days,
    finalDays: period.finalDays,
  };
}

/** The creator chrome: workspace, link count, campaigns and invites, the signed-in creator. Returns stand-in data. */
export async function getCreatorChrome(creatorId: string): Promise<CreatorChromeData> {
  const [me, groups, invites, notes] = await Promise.all([
    getCreator(creatorId),
    listCreatorLinkGroups(creatorId),
    listCreatorInvites(creatorId),
    listNotifications('creator'),
  ]);
  return {
    me: { name: me.name, sub: '@' + me.handle, initials: me.initials, photo: me.photo },
    linkCount: groups.reduce((n, g) => n + g.links.length, 0),
    campaigns: [
      ...groups
        .filter((g) => !g.ended)
        .map((g) => ({
          name: g.campaign,
          sub: g.brand + ', ends ' + g.endsOn,
          href: creatorCampaignRoute(g.campaignId),
        })),
      ...invites.map((i) => ({
        name: i.campaign,
        sub: i.brand + ', invite',
        href: creatorCampaignRoute(i.campaignId),
      })),
    ],
    syncedAgo: '4 min ago',
    notes,
  };
}
