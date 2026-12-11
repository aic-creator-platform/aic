/* AIC Creator Platform: the section tabs for each role (Lens pass, 4 Dec). One row of short tabs under the top bar
   replaces the sidebar; a group with more than one page gets a second, lighter row of sub tabs on its pages.
   `match` lists every route prefix that lights the tab, so a detail page keeps its section lit. */
import { ROUTES as R } from '@/lib/routes';

export type SubTab = { href: string; label: string; count?: number | string | null };
export type SectionTab = { href: string; label: string; icon: string; match: string[]; sub?: SubTab[] };

export function adminTabs(counts: { applications: number; requests?: number }): SectionTab[] {
  return [
    { href: R.admin, label: 'Overview', icon: 'i-home', match: [R.admin] },
    {
      href: R.adminBrands,
      label: 'Brands',
      icon: 'i-store',
      match: [R.adminBrands, R.adminRequests],
      sub: [
        { href: R.adminBrands, label: 'All brands' },
        { href: R.adminRequests, label: 'Access requests', count: counts.requests || null },
      ],
    },
    {
      href: R.adminCreators,
      label: 'Creators',
      icon: 'i-users',
      match: [R.adminCreators, R.adminApplications],
      sub: [
        { href: R.adminCreators, label: 'All creators' },
        { href: R.adminApplications, label: 'Applications', count: counts.applications || null },
      ],
    },
    {
      href: R.adminCampaigns,
      label: 'Campaigns',
      icon: 'i-flag',
      match: [R.adminCampaigns, R.adminLinks],
      sub: [
        { href: R.adminCampaigns, label: 'Campaigns' },
        { href: R.adminLinks, label: 'Tracking links' },
      ],
    },
    { href: R.adminMedia, label: 'Media', icon: 'i-play', match: [R.adminMedia] },
    {
      href: R.adminStatements,
      label: 'Money',
      icon: 'i-percent',
      match: [R.adminStatements, R.adminCommissions],
      sub: [
        { href: R.adminStatements, label: 'Statements and payouts' },
        { href: R.adminCommissions, label: 'Commission rules' },
      ],
    },
    {
      href: R.adminReports,
      label: 'Reports',
      icon: 'i-chart',
      match: [R.adminReports, R.adminAnalytics],
      sub: [
        { href: R.adminReports, label: 'Reports' },
        { href: R.adminAnalytics, label: 'Analytics' },
      ],
    },
    {
      href: R.adminSettings,
      label: 'Settings',
      icon: 'i-gear',
      match: [R.adminSettings, R.adminUsers, R.adminSync, R.adminAudit],
      sub: [
        { href: R.adminSettings, label: 'Settings' },
        { href: R.adminUsers, label: 'Users and roles' },
        { href: R.adminSync, label: 'Sync monitoring' },
        { href: R.adminAudit, label: 'Audit log' },
      ],
    },
  ];
}

export const BRAND_TABS: SectionTab[] = [
  { href: R.brand, label: 'Overview', icon: 'i-home', match: [R.brand] },
  { href: R.brandCampaigns, label: 'Campaigns', icon: 'i-flag', match: [R.brandCampaigns] },
  { href: R.brandCreators, label: 'Creators', icon: 'i-users', match: [R.brandCreators] },
  { href: R.brandMedia, label: 'Media', icon: 'i-play', match: [R.brandMedia] },
  {
    href: R.brandLinks,
    label: 'Links',
    icon: 'i-link',
    match: [R.brandLinks, R.brandPlacements],
    sub: [
      { href: R.brandLinks, label: 'Tracking links' },
      { href: R.brandPlacements, label: 'Placements' },
    ],
  },
  { href: R.brandReports, label: 'Reports', icon: 'i-file', match: [R.brandReports] },
  { href: R.brandSettings, label: 'Settings', icon: 'i-gear', match: [R.brandSettings] },
];

export const CREATOR_TABS: SectionTab[] = [
  { href: R.creator, label: 'Home', icon: 'i-home', match: [R.creator] },
  { href: R.creatorAccounts, label: 'Accounts', icon: 'i-users', match: [R.creatorAccounts] },
  { href: R.creatorMedia, label: 'Media', icon: 'i-play', match: [R.creatorMedia] },
  { href: R.creatorCampaigns, label: 'Campaigns', icon: 'i-flag', match: [R.creatorCampaigns] },
  { href: R.creatorLinks, label: 'Links', icon: 'i-link', match: [R.creatorLinks] },
  { href: R.creatorStatements, label: 'Statements', icon: 'i-file', match: [R.creatorStatements] },
];

/** is `path` inside this tab? The role's home matches only itself; the others match their prefixes */
export function inTab(tab: SectionTab, path: string, home: string) {
  return tab.match.some((m) => (m === home ? path === home : path === m || path.startsWith(m + '/')));
}
