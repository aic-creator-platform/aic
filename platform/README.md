# AIC Creator Platform

The AIC Creator Platform app: public pages, sign in and onboarding, and the admin, brand and creator screens. A Next.js
(App Router) and TypeScript project. Stage 12 ported the approved static front end (site/) here unchanged; every figure,
name and link string is still a stand-in, served by the data layer below. The backend (database, roles, Amazon Ads
API) plugs in at stage 13 without touching the pages.

## Quick start

From this folder:

```
npm run dev                  # development server on http://localhost:3000
npm run build                # production build
npm run start -- -p 8796     # serve the production build
```

## Scripts

| Script                                    | What it does                                                                                  |
| ----------------------------------------- | --------------------------------------------------------------------------------------------- |
| `npm run typecheck`                       | `tsc --noEmit`                                                                                |
| `npm run lint`                            | ESLint (Next core-web-vitals and TypeScript rules); zero errors and zero warnings             |
| `npm run format` / `npm run format:check` | Prettier (`.prettierrc`: printWidth 120, single quotes, semicolons)                           |
| `npm run test:e2e`                        | Playwright Test (tests/e2e) against `npm run start` on a free port; run `npm run build` first |
| `npm run check`                           | typecheck, lint, format:check, then build                                                     |

Packages: next, react, react-dom and typescript, with the React and Node type packages; dev tools: eslint,
eslint-config-next, prettier and @playwright/test. Nothing else is installed.

## Folder structure

```
platform/
  app/
    layout.tsx             root: globals.css, font preloads, favicons, ToastProvider, and the head script (js and
                           is-loading flags, set before first paint so nothing flashes before hydration)
    globals.css            the one stylesheet, unchanged from the static build; tokens in the first :root block
    not-found.tsx          404, with the public header and footer
    (public)/              /, /request-access, /apply, /terms, /privacy; Home's sections in _components/
    (auth)/                /sign-in, /forgot-password, /reset-password; bare chrome
    (setup)/               /invite, /onboarding/brand, /onboarding/creator; bare chrome
    admin/, brand/, creator/
                           each role's layout (chrome, ChromeProvider, the brand's DateRangeProvider) and screens;
                           a screen's own client parts in its _components/ folder
  components/
    providers/             ToastProvider, ChromeProvider (panels, drawer, notifications, sync), DateRangeProvider
    chrome/                the role chromes, public header and footer, and their client parts (panels, search,
                           notifications, date range, drawer, current-page links, brand switcher, 390 menu)
    ui/                    Dialog and SideSheet, Dialogs, Form, Steps, Tabs, HashViews, Seg, LineChart, WindowBar,
                           MidTrunc, CopyButton, RetryButton, SavedSwitch, SaveButton, ToastButton, Reveal, Money, Icon
    table/                 QuietTable and DataTable, TableBox, Paged, RowSheets and their configs, cells, Views
    partials/              pieces several screens share: earnings tile, link rows and sheet, dialogs, CSV export,
                           API keys, social accounts, statements, campaign head
    media/Img.tsx          picture and srcset markup from the image manifest
  emails/                  WeeklyReport, MonthlyReport (shown in the Send a test dialog)
  lib/
    types.ts               one type per entity, plus the display shapes the screens render
    data/                  every stand-in, behind async query functions (see Stage 13)
    actions/               one server action per form (forms.ts); fieldsOf and submit (index.ts)
    hooks/                 useUrl, useMedia, useFocus, useFormCheck, useCopyToClipboard, useScrollLock,
                           useViewSwap, useInView
    client/files.ts        the clipboard and file downloads
    auth.ts, routes.ts     roleForEmail and each role's home; every route and the stand-in ids
    overview.ts            every brand overview figure for a view and a date range
    format.ts, tones.ts    money, counts, dates, labels; the 14-day bar's tones and day labels
    tables.ts, placements.ts, cx.ts
  docs/                    architecture.md (where state lives, the component map), before-launch.md, image-sources.md
  tests/e2e/               Playwright tests: every route, the brand overview, tables, sheets, dialogs, flows
```

## How a screen is put together

Pages are server components: a page awaits its data from `lib/data` and renders markup. Interaction lives in small
client components placed where it happens (a chart, a toggle, a table, a dialog's confirm), with server-rendered
markup passed in as children. Shared state sits in a few providers and in the URL. docs/architecture.md has the
details: where each kind of state lives, the component map, and the few places the app touches the DOM directly.

Internal links are plain anchors, so each screen loads in full as the static front end did (Home's load sequence,
hash views such as `#winter-glow`, query flags such as `?as=admin`). Moving to `next/link` is a later choice.

Metadata (title, description, robots, theme colour, Open Graph on public pages) uses the Next metadata API. There is
no `metadataBase` because the domain is not known yet; Home writes its og:image tags directly for the same reason.

## Stage 13: where the backend plugs in

| Part                     | File                                                                                  | What to do                                                                                                                                                                                                                                                                                                             |
| ------------------------ | ------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Data                     | `lib/data/public.ts`, `brand.ts`, `creator.ts`, `admin.ts`, `chrome.ts`               | replace each function's body with database or Amazon Ads calls; keep the signature and the return shape (`lib/types.ts`). Every function is marked "Returns stand-in data". Then delete `lib/data/standins.ts` and `lib/data/source/copy-tables.json`.                                                                 |
| Forms                    | `lib/actions/forms.ts`                                                                | each form, dialog confirm and Save calls its server action through `submit()`; today each answers OK. Write to the database there; the screen moves on only when the answer is OK. Each screen passes its action straight to the component that sends it (for example `<DialogConfirm action={disconnectAmazonAds}>`). |
| Sign in                  | `lib/auth.ts` `roleForEmail`, `lib/actions/forms.ts` `signIn`                         | real authentication and the account's role instead of the email domain                                                                                                                                                                                                                                                 |
| Who is signed in         | `lib/routes.ts` `STANDIN`                                                             | the brand and creator screens use the stand-in ids; read them from the session instead                                                                                                                                                                                                                                 |
| Detail ids               | `generateStaticParams` in `app/admin/brands/[id]`, `creators/[id]`, `statements/[id]` | list real ids, or drop `dynamicParams = false` and render on request                                                                                                                                                                                                                                                   |
| Pagers                   | the pager markup on list screens                                                      | pages past 1 need the backend                                                                                                                                                                                                                                                                                          |
| Switches                 | components/ui/SavedSwitch.tsx                                                         | report, alert and Discord switches only show "Saved" today; give them an action when their settings are stored                                                                                                                                                                                                         |
| State kept on the client | `Dialogs`, `TableBox` patches, brand report recipients, notifications read            | they hold what this front end changes today; after an action succeeds, refresh from the server instead (docs/architecture.md)                                                                                                                                                                                          |
| Sync retry               | `useSyncRetry` in components/providers/ChromeProvider.tsx                             | shows Syncing then Sync failed; call the real retry there                                                                                                                                                                                                                                                              |
| Discord webhook          | /admin/settings, Discord tab                                                          | the field has no Save in the approved design; the test button only shows its toast                                                                                                                                                                                                                                     |
| Domain                   | `SITE_URL` is not set anywhere yet                                                    | add `metadataBase` in `app/layout.tsx`, then move Home's og:image into its metadata                                                                                                                                                                                                                                    |

## To change X, edit Y

| To change                                                                                     | Edit                                                                                                                                                                                    |
| --------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Colours, type sizes, spacing, radii, motion timings                                           | the first `:root` block of app/globals.css (keep design/tokens.css in step)                                                                                                             |
| Logo, wordmark                                                                                | public/brand/ (the mark images in components/chrome/*.tsx, the lockup in app/(public)/page.tsx and the emails); the wordmark face is `--f-wordmark`                                     |
| Light or navy ground for a part                                                               | its scope class, `u-onNavy` or `u-onLight`, on an ancestor                                                                                                                              |
| Public header or 390 menu                                                                     | components/chrome/PublicHeader.tsx                                                                                                                                                      |
| Footer                                                                                        | components/chrome/PublicFooter.tsx                                                                                                                                                      |
| Admin, brand or creator sidebar, top bar, tab bar                                             | components/chrome/AdminChrome.tsx, BrandChrome.tsx, CreatorChrome.tsx                                                                                                                   |
| Top bar search results                                                                        | `getSearchIndex` in lib/data/brand.ts; the suggestions shown before typing, `getAdminChrome` / `getBrandChrome` in lib/data/chrome.ts                                                   |
| Sidebar counts, workspace name, campaigns in the sidebar, notifications, the signed-in person | `getAdminChrome`, `getBrandChrome`, `getCreatorChrome`, `listNotifications` in lib/data/chrome.ts (passed in by each role's layout)                                                     |
| Any name, figure or date on a screen                                                          | the query function the page awaits at its top (lib/data); the page and its components only format and place it                                                                          |
| Icons                                                                                         | components/chrome/Sprite.tsx (`i-<name>` symbols), used through components/ui/Icon.tsx                                                                                                  |
| A screen's copy                                                                               | its page.tsx under app/                                                                                                                                                                 |
| A side sheet's labels                                                                         | components/partials/Sheet*.tsx (values come from the row)                                                                                                                               |
| A table's rows                                                                                | the query function it calls in lib/data (stand-ins come from copy.md's tables in lib/data/source/copy-tables.json)                                                                      |
| A table's columns or look                                                                     | the `cols` and other props where the page renders `QuietTable` (props documented in components/table/QuietTable.tsx; cells in cells.tsx)                                                |
| Brand overview figures, charts, top creators                                                  | `getBrandOverview` in lib/data/brand.ts (series in lib/data/standins.ts); every figure for a view and range is worked out in lib/overview.ts; the sections are in app/brand/_components |
| Creator earnings chart and tile                                                               | `getCreatorEarnings` and `getCreatorEarningsSummary` in lib/data/creator.ts                                                                                                             |
| A statement (creator, admin, Home)                                                            | `listCreatorStatementDocs` / `getStatementDoc` in lib/data/creator.ts, drawn by components/partials/Statement.tsx                                                                       |
| Home's example sale and the counter strip                                                     | `getHomeShowcase` in lib/data/public.ts (also the sign-in panel and the 390 menu); Home's sections are in app/(public)/_components                                                      |
| The weekly and monthly emails                                                                 | `getWeeklyReport`, `getMonthlyReport` in lib/data/brand.ts                                                                                                                              |
| The Home creator strip                                                                        | `listFeaturedCreators` (lib/data/source/creators.json)                                                                                                                                  |
| Page title and description                                                                    | the `metadata` export at the top of the page, or `generateMetadata` where the title names a record (creator, brand, statement)                                                          |
| Where sign in sends each role                                                                 | `HOME` in lib/auth.ts                                                                                                                                                                   |
| An interaction                                                                                | the client component that owns it: the screen's `_components/` folder, or the shared piece it uses (components/ui, components/table, components/chrome)                                 |
| A shared state (toast, panels, drawer, date range)                                            | components/providers                                                                                                                                                                    |
| A table's filters, selection or row sheet                                                     | components/table (TableBox, DataTable, RowSheets and sheets.ts)                                                                                                                         |
| A dialog                                                                                      | the screen's markup (`ModalDialog`), opened by `DialogOpen`; its confirm is `DialogConfirm` or `FormConfirm`                                                                            |
| A step flow (onboarding, invite, request access, apply, password)                             | the page's markup with components/ui/Steps.tsx                                                                                                                                          |
| Form error lines and checks                                                                   | the `rules` passed to `CheckedForm`, `StepForm` or `useFormCheck` (copy.md errors)                                                                                                      |

## Forms

Field names are unchanged from the static front end.

| Screen                            | Form                                 | Action                                                               | Field names                                                                                                                                         |
| --------------------------------- | ------------------------------------ | -------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| /request-access                   | Request access                       | requestAccess                                                        | name, work_email, company_name, you_are, amazon_marketplaces, brand_registry, creator_count, anything_else                                          |
| /apply                            | Creator application                  | applyAsCreator                                                       | full_name, email, platform, handle, followers (one set per account), placements, anything_else                                                      |
| /sign-in                          | Sign in                              | signIn                                                               | email, password                                                                                                                                     |
| /forgot-password, /reset-password | Password                             | requestPasswordReset, setNewPassword                                 | email / new_password, new_password_again                                                                                                            |
| /onboarding/brand                 | Brand setup                          | createBrandAccount, connectAmazonAds, saveAdvertiserProfile          | name, email, password, advertiser_profile, marketplace                                                                                              |
| /onboarding/creator               | Creator setup                        | createCreatorAccount, saveCreatorAccounts, saveCreatorPayout         | full_name, email, password, display_name, platform, handle, followers, payout_email, placements                                                     |
| /invite                           | Accept the invite                    | acceptInvite                                                         |                                                                                                                                                     |
| /creator/profile                  | Profile                              | saveProfile                                                          | name, email, platform, handle, followers, placements, payout_email                                                                                  |
| /brand/reports                    | Add a recipient                      | addReportRecipient                                                   | email                                                                                                                                               |
| /brand/settings                   | Disconnect, revoke a key             | disconnectAmazonAds, revokeApiKey                                    |                                                                                                                                                     |
| /admin/brands                     | Add a brand                          | addBrand                                                             | brand_name, marketplace, brand_user_name, brand_user_email                                                                                          |
| /admin/campaigns                  | Create a campaign, Invite creators   | createCampaign, inviteCreators                                       | brand, campaign_name, amazon_product, starts, ends / creators, rate_manychat, rate_facebook_bio_button, rate_link_in_bio, monthly_retainer, message |
| /admin/users, /admin/brands/[id]  | Invite a user                        | inviteUser                                                           |                                                                                                                                                     |
| /admin/statements/[id]            | Add an adjustment                    | addAdjustment                                                        | adjustment_type, amount, note                                                                                                                       |
| /admin/commissions                | A commission rule                    | saveCommissionRule                                                   |                                                                                                                                                     |
| /admin/settings                   | White-label, Subscriptions, API keys | saveWhiteLabel, saveSubscriptionEndpoint, createApiKey, revokeApiKey | the white-label fields, subscription_endpoint_url                                                                                                   |
| /admin/sync                       | Sync alerts                          | saveSyncAlerts                                                       |                                                                                                                                                     |

## Checks

`npm run check` and `npm run test:e2e` (after a build) are the gate. Stage 12 matched every route to the static front
end (build/port/parity-report.md); stage 12b refactored the app to idiomatic React and matched every route, the key
interaction states and Home's motion to the pre-refactor app pixel for pixel (build/refactor/report.md, with the
capture scripts in build/refactor). For a quick check of a running app, `python ../build/port/smoke.py <port>`
visits every route at 1440 and 390 for console errors, failed requests, broken images and internal links.

## Before launch

See docs/before-launch.md: the domain, legal text, contact details, the swap list of stand-ins, and the copy still needed. Photo credits are in docs/image-sources.md. The footer's Digital Heroes credit link points to digitalheroesstore.com; confirm the spelling.
