/* AIC Creator Platform: every route, in one place (build/port/route-map.md maps the old .html files here).
   Detail routes hold the one stand-in record the static front end showed; stage 13 lists real ids. */

export const STANDIN = {
  brandId: 'haverly-skin',
  creatorId: 'imani-brooks',
  statementId: 'imani-brooks-2026-10',
} as const;

export const ROUTES = {
  home: '/',
  requestAccess: '/request-access',
  apply: '/apply',
  howItWorks: '/how-it-works',
  invite: '/invite',
  terms: '/terms',
  privacy: '/privacy',
  signIn: '/sign-in',
  forgotPassword: '/forgot-password',
  resetPassword: '/reset-password',
  onboardingBrand: '/onboarding/brand',
  onboardingCreator: '/onboarding/creator',
  admin: '/admin',
  adminBrands: '/admin/brands',
  adminBrand: '/admin/brands/' + STANDIN.brandId,
  adminCreators: '/admin/creators',
  adminCreator: '/admin/creators/' + STANDIN.creatorId,
  adminApplications: '/admin/applications',
  adminCampaigns: '/admin/campaigns',
  adminLinks: '/admin/links',
  adminCommissions: '/admin/commissions',
  adminStatements: '/admin/statements',
  adminStatement: '/admin/statements/' + STANDIN.statementId,
  adminReports: '/admin/reports',
  adminAnalytics: '/admin/analytics',
  adminUsers: '/admin/users',
  adminSync: '/admin/sync',
  adminSettings: '/admin/settings',
  adminMedia: '/admin/media',
  adminAudit: '/admin/audit',
  brand: '/brand',
  brandCampaigns: '/brand/campaigns',
  brandCreators: '/brand/creators',
  brandPlacements: '/brand/placements',
  brandLinks: '/brand/links',
  brandReports: '/brand/reports',
  brandSettings: '/brand/settings',
  brandMedia: '/brand/media',
  creator: '/creator',
  creatorLinks: '/creator/links',
  creatorStatements: '/creator/statements',
  creatorProfile: '/creator/profile',
  creatorAccounts: '/creator/accounts',
  creatorMedia: '/creator/media',
  creatorCampaigns: '/creator/campaigns',
} as const;

/** One creator campaign page (/creator/campaigns/winter-glow). */
export const creatorCampaignRoute = (campaignId: string) => ROUTES.creatorCampaigns + '/' + campaignId;
