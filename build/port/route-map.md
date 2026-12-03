# Route map: static front end to Next.js

Old file (site/) to new route (platform/). Internal links in every page, partial, table link, side sheet link and
search result point at these routes (lib/routes.ts holds them; build/port/tools/convert.py rewrote the markup).

| Old file | New route | Page file | Layout (route group) |
|---|---|---|---|
| site/index.html | `/` | platform/app/(public)/page.tsx | (public) |
| site/apply.html | `/apply` | platform/app/(public)/apply/page.tsx | (public) |
| site/privacy.html | `/privacy` | platform/app/(public)/privacy/page.tsx | (public) |
| site/request-access.html | `/request-access` | platform/app/(public)/request-access/page.tsx | (public) |
| site/terms.html | `/terms` | platform/app/(public)/terms/page.tsx | (public) |
| site/forgot-password.html | `/forgot-password` | platform/app/(auth)/forgot-password/page.tsx | (auth) |
| site/reset-password.html | `/reset-password` | platform/app/(auth)/reset-password/page.tsx | (auth) |
| site/sign-in.html | `/sign-in` | platform/app/(auth)/sign-in/page.tsx | (auth) |
| site/invite.html | `/invite` | platform/app/(setup)/invite/page.tsx | (setup) |
| site/onboarding-brand.html | `/onboarding/brand` | platform/app/(setup)/onboarding/brand/page.tsx | (setup) |
| site/onboarding-creator.html | `/onboarding/creator` | platform/app/(setup)/onboarding/creator/page.tsx | (setup) |
| site/creator-overview.html | `/creator` | platform/app/creator/page.tsx | creator |
| site/creator-links.html | `/creator/links` | platform/app/creator/links/page.tsx | creator |
| site/creator-profile.html | `/creator/profile` | platform/app/creator/profile/page.tsx | creator |
| site/creator-statements.html | `/creator/statements` | platform/app/creator/statements/page.tsx | creator |
| site/brand-overview.html | `/brand` | platform/app/brand/page.tsx | brand |
| site/brand-campaigns.html | `/brand/campaigns` | platform/app/brand/campaigns/page.tsx | brand |
| site/brand-creators.html | `/brand/creators` | platform/app/brand/creators/page.tsx | brand |
| site/brand-links.html | `/brand/links` | platform/app/brand/links/page.tsx | brand |
| site/brand-placements.html | `/brand/placements` | platform/app/brand/placements/page.tsx | brand |
| site/brand-reports.html | `/brand/reports` | platform/app/brand/reports/page.tsx | brand |
| site/brand-settings.html | `/brand/settings` | platform/app/brand/settings/page.tsx | brand |
| site/admin-overview.html | `/admin` | platform/app/admin/page.tsx | admin |
| site/admin-analytics.html | `/admin/analytics` | platform/app/admin/analytics/page.tsx | admin |
| site/admin-applications.html | `/admin/applications` | platform/app/admin/applications/page.tsx | admin |
| site/admin-brands.html | `/admin/brands` | platform/app/admin/brands/page.tsx | admin |
| site/admin-brand.html | `/admin/brands/haverly-skin` | platform/app/admin/brands/[id]/page.tsx | admin |
| site/admin-campaigns.html | `/admin/campaigns` | platform/app/admin/campaigns/page.tsx | admin |
| site/admin-commissions.html | `/admin/commissions` | platform/app/admin/commissions/page.tsx | admin |
| site/admin-creators.html | `/admin/creators` | platform/app/admin/creators/page.tsx | admin |
| site/admin-creator.html | `/admin/creators/imani-brooks` | platform/app/admin/creators/[id]/page.tsx | admin |
| site/admin-links.html | `/admin/links` | platform/app/admin/links/page.tsx | admin |
| site/admin-reports.html | `/admin/reports` | platform/app/admin/reports/page.tsx | admin |
| site/admin-settings.html | `/admin/settings` | platform/app/admin/settings/page.tsx | admin |
| site/admin-statements.html | `/admin/statements` | platform/app/admin/statements/page.tsx | admin |
| site/admin-statement.html | `/admin/statements/imani-brooks-2026-10` | platform/app/admin/statements/[id]/page.tsx | admin |
| site/admin-sync.html | `/admin/sync` | platform/app/admin/sync/page.tsx | admin |
| site/admin-users.html | `/admin/users` | platform/app/admin/users/page.tsx | admin |
| site/404.html | any unknown path (404 status) | platform/app/not-found.tsx | root (renders the public header and footer itself) |

## Route groups and layouts
- `(public)`: public header, its 390 menu and the footer (app/(public)/layout.tsx).
- `(auth)`: sign in, forgot and reset password on the bare chrome and the toast region.
- `(setup)`: `/invite`, `/onboarding/brand` and `/onboarding/creator`, also on the bare chrome. The brief lists /invite with the
  public pages, but its approved design uses the bare chrome (site/src/pages/invite.body.html, `chrome: bare`); parity
  keeps it there. The URL is `/invite` as asked; only the folder group differs.
- `admin`, `brand`, `creator`: one layout each with that role's chrome (sidebar, top bar, panels; the creator layout adds
  the 390 tab bar) and the toast region.

## Detail routes
The static site linked many rows to one stand-in detail page. Each `[id]` route prerenders that one id and returns 404 for
any other (`dynamicParams = false`); stage 13 lists real ids in `generateStaticParams` or makes the route dynamic.

| Old file | Route | Stand-in id |
|---|---|---|
| admin-brand.html | /admin/brands/[id] | haverly-skin |
| admin-creator.html | /admin/creators/[id] | imani-brooks |
| admin-statement.html | /admin/statements/[id] | imani-brooks-2026-10 |

## Query strings and hashes kept as they were
`?view=settling|projected` (brand overview), `?as=admin` (admin viewing a brand), `?page=2` (brand creators),
`?month=` and `?status=` (statements, chips), `?creator=` (commission rules, tracking links), `?step=2` (brand onboarding),
`?expired` (reset password), `?closed` (invite), `#winter-glow`, `#holiday-sets`, `#retinol-launch` (campaign detail views),
`#team` and other tab hashes, `#add-brand` (opens the dialog), `#2026-11` (statement month).
