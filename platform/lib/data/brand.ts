/* AIC Creator Platform: queries behind the brand screens (and the admin's view of one brand).
   Each returns stand-in data (stage 12) from copy.md's tables or the old global.js figures; stage 13 swaps the
   bodies for database and Amazon Ads calls and keeps the signatures. */
import { copyTable } from './source';
import {
  CLICKS,
  SALES,
  SALES_P,
  FINAL_DAYS,
  OVERVIEW_SERIES,
  OVERVIEW_PLACES,
  OVERVIEW_CREATORS,
  OVERVIEW_LAST_WEEK,
  OVERVIEW_AOV,
  SEARCH,
} from './standins';
import { dayNames } from '@/lib/format';
import { getFormWeeks } from './public';
import { ROUTES } from '@/lib/routes';
import type {
  BrandInvite,
  MonthlyReportData,
  WeeklyReportData,
  ApiKey,
  BrandSummary,
  BrandOverviewData,
  CampaignDetail,
  SearchIndex,
  TableData,
} from '@/lib/types';

export type CampaignId = 'winter-glow' | 'holiday-sets' | 'retinol-launch';

/** One brand: name, sidebar initials, marketplace, Amazon Ads connection and counts. Returns stand-in data. */
export async function getBrand(brandId: string): Promise<BrandSummary> {
  return {
    id: brandId,
    name: 'Haverly Skin',
    initials: 'HS',
    marketplace: 'amazon.com',
    amazonAds: 'connected',
    accountType: 'seller',
    marketplaceLabel: 'Amazon.com',
    lastSyncAgo: '4 min ago',
    creatorCount: 38,
    linkCount: 114,
  };
}

/** Every brand's API keys. Returns stand-in data. */
export async function listAllApiKeys(): Promise<ApiKey[]> {
  return [
    {
      brandId: 'haverly-skin',
      name: 'Haverly Skin, Reporting key',
      key: 'aic_live_K7mQ2xVb9TrN4wLp3f9a',
      createdOn: 'Nov 12',
      lastUsed: '2 days ago',
    },
    {
      brandId: 'haverly-skin',
      name: 'Haverly Skin, Spreadsheet sync',
      key: 'aic_live_P3nX8cRt5HqZ1vYmc2e4',
      createdOn: 'Nov 20',
      lastUsed: 'today',
    },
    {
      brandId: 'northfield-naturals',
      name: 'Northfield Naturals, Warehouse sync',
      key: 'aic_live_W9dF4kLs2NpB6xQtb71c',
      createdOn: 'Oct 28',
      lastUsed: 'today',
    },
    {
      brandId: 'fernway-home',
      name: 'Fernway Home, Reporting key',
      key: 'aic_live_T2hJ7vMq8RcX5nKw08de',
      createdOn: 'Nov 3',
      lastUsed: '5 days ago',
    },
    {
      brandId: 'pipwell-baby',
      name: 'Pipwell Baby, Reporting key',
      key: 'aic_live_M6bY3pWz9LsD4qHr5a17',
      createdOn: 'Nov 25',
    },
  ];
}

/** A brand's API keys. Returns stand-in data. */
export async function listApiKeys(brandId: string): Promise<ApiKey[]> {
  return (await listAllApiKeys()).filter((k) => k.brandId === brandId);
}

/** Overview: series per metric, placements and top creators for the last 30 days (the screen narrows to 7 or 14). Returns stand-in data. */
export async function getBrandOverview(brandId: string): Promise<BrandOverviewData> {
  const s = OVERVIEW_SERIES;
  return {
    brandId,
    finalDays: FINAL_DAYS,
    days: dayNames(30),
    series: { clicks: CLICKS, dpv: s.dpv, atc: s.atc, purchases: s.purchases, units: s.units, sales: SALES },
    projected: { dpv: s.dpvP, atc: s.atcP, purchases: s.purchasesP, units: s.unitsP, sales: SALES_P },
    placements: OVERVIEW_PLACES,
    creators: OVERVIEW_CREATORS,
    lastWeek: OVERVIEW_LAST_WEEK,
    aov: OVERVIEW_AOV,
    imageBase: '/images/creators/',
    creatorHref: ROUTES.brandCreators + '#',
    csvName: 'haverly-skin-overview-',
    change30: { clicks: 12, dpv: 9, atc: 4, purchases: -2, units: 3, sales: 7 },
    creatorCount: 38,
    formWeeks: await getFormWeeks(),
  };
}

/** Campaigns of a brand, with creators, dates, final and settling sales and status. Returns stand-in data. */
export async function listCampaigns(_brandId: string): Promise<TableData> {
  return copyTable('Brand: campaigns (brand-campaigns.html)');
}

/** Each campaign's detail head: dates, product, sales final, settling and projected, link count. Returns stand-in data. */
export async function listCampaignDetails(_brandId: string): Promise<CampaignDetail[]> {
  return [
    {
      id: 'winter-glow',
      name: 'Winter glow',
      creators: 18,
      endsOn: 'Dec 31',
      product: {
        src: 'products/product-amber-dropper.jpg',
        alt: 'Amber glass dropper bottle of Vitamin C serum',
        line: 'Vitamin C serum',
      },
      sales: { final: 18920.4, settling: 10632.85, projected: 31709.5 },
      links: 54,
    },
    {
      id: 'holiday-sets',
      name: 'Holiday sets',
      creators: 12,
      endsOn: 'Dec 24',
      /* checkpoint 3 final a7: Holiday sets has its own gift set photo. It sits beside its product line, so alt=""
         (copy.md alt rule for thumbnails beside their name). CLIENT COPY REQUIRED: an alt line for
         products/product-serum-gift-set.jpg if the copywriter wants this photo described on its own. */
      product: { src: 'products/product-serum-gift-set.jpg', alt: '', line: 'Vitamin C serum holiday set' },
      sales: { final: 8512.3, settling: 6084.9, projected: 15831.39 },
      links: 36,
      linkBase: 'amazon.com/dp/B0DH7RX2NM?maas=maas_adg_api_588124207_static',
    },
    {
      id: 'retinol-launch',
      name: 'Retinol launch',
      creators: 8,
      endsOn: 'Jan 15',
      startedOn: 'Nov 17',
      finalSoFar: ['Nov 17', 'Nov 18'],
      product: {
        src: 'products/product-frosted-jar.jpg',
        alt: 'Frosted glass jar of Retinol night cream beside its box',
        line: 'Retinol night cream',
      },
      sales: { final: 913.55, settling: 3152.4, projected: 4705.29 },
      links: 24,
      linkBase: 'amazon.com/dp/B0DJ4TPZ8C?maas=maas_adg_api_588124366_static',
    },
  ];
}

/** The product photo and line shown on each campaign row. Returns stand-in data. */
export async function listCampaignProducts(_brandId: string): Promise<TableData> {
  return copyTable('(a2) Brand campaigns: Holiday sets and Retinol launch / Product on each row');
}

/** One campaign's creators tab. Returns stand-in data. */
export async function listCampaignCreators(campaignId: CampaignId): Promise<TableData> {
  return copyTable(
    {
      'winter-glow': 'Brand: campaigns (brand-campaigns.html) / Creators tab',
      'holiday-sets': '(a2) Brand campaigns: Holiday sets and Retinol launch / Creators tab',
      'retinol-launch': '(a2) Brand campaigns: Holiday sets and Retinol launch / Creators tab #2',
    }[campaignId],
  );
}

/** One campaign's placements tab. Returns stand-in data. */
export async function listCampaignPlacements(campaignId: CampaignId): Promise<TableData> {
  return copyTable(
    {
      'winter-glow': 'Brand: campaigns (brand-campaigns.html) / Placements tab',
      'holiday-sets': '(a2) Brand campaigns: Holiday sets and Retinol launch / Placements tab',
      'retinol-launch': '(a2) Brand campaigns: Holiday sets and Retinol launch / Placements tab #2',
    }[campaignId],
  );
}

/** One campaign's tracking links, a page of 20. Returns stand-in data. */
export async function listCampaignLinks(campaignId: CampaignId, page = 1): Promise<TableData> {
  if (campaignId === 'winter-glow') return copyTable('Brand: campaigns (brand-campaigns.html) / Tracking links tab');
  if (campaignId === 'retinol-launch')
    return copyTable('(a2) Brand campaigns: Holiday sets and Retinol launch / Tracking links tab #4');
  return copyTable(
    page === 2
      ? '(a2) Brand campaigns: Holiday sets and Retinol launch / Tracking links tab #2'
      : '(a2) Brand campaigns: Holiday sets and Retinol launch / Tracking links tab',
  );
}

/** A brand's creators, 20 a page (38 in all). Returns stand-in data. */
export async function listBrandCreators(_brandId: string, page = 1): Promise<TableData> {
  return copyTable(
    page === 2
      ? 'Brand: creators (brand-creators.html) / The rest of the 38, for search, sorting and the Holiday sets and Retinol launch totals'
      : 'Brand: creators (brand-creators.html)',
  );
}

/** Placements compared across the brand's campaigns. Returns stand-in data. */
export async function listPlacementTotals(_brandId: string): Promise<TableData> {
  return copyTable('Brand: placements (brand-placements.html)');
}

/** A brand's tracking links, page 1 of 114. Returns stand-in data. */
export async function listBrandTrackingLinks(_brandId: string): Promise<TableData> {
  return copyTable('Brand: tracking links (brand-links.html)');
}

/** Who gets the brand's weekly and monthly reports. Returns stand-in data. */
export async function listReportRecipients(_brandId: string): Promise<TableData> {
  return copyTable('Brand: reports (brand-reports.html)');
}

/** The brand's team (settings, and the admin's brand detail). Returns stand-in data. */
export async function listBrandTeam(_brandId: string): Promise<TableData> {
  const t = copyTable('Admin: brand detail, Haverly Skin (admin-brand.html) / Team tab');
  /* Ana Ruiz signs in for Haverly Skin (lib/data/accounts.ts) */
  return { ...t, rows: [['Ana Ruiz', 'ana@haverly.example', 'Just now'], ...t.rows] };
}

/** The top bar search index for a role. Returns stand-in data. */
export async function getSearchIndex(role: 'brand' | 'admin'): Promise<SearchIndex> {
  return SEARCH[role];
}

/** The weekly report email for a brand. Returns stand-in data. */
export async function getWeeklyReport(_brandId: string): Promise<WeeklyReportData> {
  return {
    brand: 'Haverly Skin',
    week: { from: 'Nov 10', to: 'Nov 16' },
    final: 12848.91,
    sinceFinal: 3655.51,
    sinceDays: ['Nov 17', 'Nov 18'],
    settling: 19870.15,
    settlingDays: { from: 'Nov 19', to: 'Dec 2' },
    places: [
      { placement: 'manychat', clicks: 1593, sales: 5833.41 },
      { placement: 'link-in-bio', clicks: 1467, sales: 4085.95 },
      { placement: 'facebook-bio-button', clicks: 1015, sales: 2929.55 },
    ],
    top: { name: 'Imani Brooks', sales: 2490.87 },
  };
}

/** The monthly report email for a brand. Returns stand-in data. */
export async function getMonthlyReport(_brandId: string): Promise<MonthlyReportData> {
  return {
    brand: 'Haverly Skin',
    month: 'November',
    final: 31506.6,
    settling: 18227.08,
    settlingFrom: 'Nov 19',
    places: [
      { placement: 'manychat', clicks: 7060, sales: 14304, settling: 8275 },
      { placement: 'link-in-bio', clicks: 6500, sales: 10019.26, settling: 5796 },
      { placement: 'facebook-bio-button', clicks: 4497, sales: 7183.34, settling: 4156 },
    ],
    top: [
      { name: 'Imani Brooks', sales: 6107.56 },
      { name: 'Sadie Quinn', sales: 3215.8 },
      { name: 'Marcus Webb', sales: 2847.13 },
    ],
  };
}

/** A brand user's setup invite, with the Amazon Ads profiles and marketplaces offered once connected. Returns stand-in data. */
export async function getBrandInvite(_token: string): Promise<BrandInvite> {
  return {
    brandId: 'haverly-skin',
    brand: 'Haverly Skin',
    name: 'Nathan Ellery',
    email: 'nathan@haverlyskin.example',
    profiles: ['Haverly Skin, seller'],
    marketplaces: ['Amazon.com, United States'],
  };
}
