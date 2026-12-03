# Stage 12 port: progress

Brief: build/port/brief.md. Reference: site/ (never edited). App: platform/.
Resume rule: read this file top to bottom, then carry on from the first unchecked step.

## Approach (decided 2026-12-03, run 1)
- A one-off converter, build/port/tools/convert.py, turns site/src bodies and partials into TSX:
  attributes to React names, whitespace kept where it renders, entities, SVG camelCase, `.html` links to routes,
  `{{table}}` `{{img}}` `{{csv}}` `{{bars}}` `{{> partial}}` to typed components. After the port the TSX is the
  source; the converter is kept only as a record of how the port was made.
- Behaviour: global.js ported to TypeScript in platform/lib/behaviours/. Each module runs inside the element that
  owns it (a `Hook` client component renders that element and binds the behaviour to its ref). Chrome behaviours
  live in the chrome client components. Chrome and page talk through document CustomEvents and lib/client/bus.ts.
  Nothing queries the whole document.
- Links stay plain anchors (full loads), so the Home load sequence, hash views and query flags work as today.
- Route groups: (public) public chrome; (auth) bare chrome; (setup) bare chrome for /invite and /onboarding/*
  (invite's body uses the bare chrome, so parity keeps it there; logged in route-map.md).
- Stand-in ids for detail routes: /admin/brands/haverly-skin, /admin/creators/imani-brooks,
  /admin/statements/imani-brooks-2026-10. Other ids 404 (dynamicParams false).
- og:image on Home is written as a hoisted meta tag, because the Metadata API would resolve a relative image
  against a fallback localhost origin without metadataBase.
- The head script adds is-loading only on "/" (the only page with the hero); the hero removes it as global.js did.

## Steps
- [x] 1 Scaffold: next.config, tsconfig, root layout, globals.css, fonts, public assets, lib/types.ts, data layer,
      sprite, layouts (public, auth, setup, admin, brand, creator)
- [x] 2 Public and auth pages, 404; build passes; parity
- [x] 3 Creator pages and creator onboarding; build; parity
- [x] 4 Brand pages and brand onboarding; build; parity
- [x] 5 Admin pages; build; parity
- [x] 6 Interactions walk-through on both servers; console check on every route
- [x] 7 README, route-map.md, parity-report.md, review-log entry, scratch cleanup
- [x] 8 Move the stand-in figures still typed inline in page JSX behind lib/data query functions, page by page,
      rerunning parity.py --only <page> after each (parity-open.md item 2)
      - [x] creator: creator-overview, creator-links, creator-statements, creator-profile, invite, onboarding-creator
      - [x] brand: brand-overview, brand-campaigns, brand-creators, brand-placements, brand-links, brand-reports,
            brand-settings, onboarding-brand
      - [x] admin: 16 pages
      - [x] public and auth: index, request-access, apply, terms, privacy, sign-in, forgot/reset-password, 404
      - [x] chrome (sidebar counts, workspace names, notifications) through the layouts
- [x] 9 Toast race fix in platform/ only (Studio lead's call, parity-open item 1), re-run that interaction, note it
- [x] 10 Full gate again (build, all captures, all interactions, console), parity-report.md, review log, stop servers

## Log
- run 1: surveyed site/ (39 pages, 41 partials, global.js 2124 lines, tables.py), wrote this plan.
- run 1: scaffold done. lib/client (dom, bus, toast, forms, midTrunc, chart), lib/behaviours (every global.js block),
  lib/data (types, stand-ins, query functions), lib/actions (one server action per form), lib/auth (roleForEmail),
  components (Hook, Img, Icon, QuietTable, CsvSource, Bars, Toast, useChrome, CreatorStrip), layouts, converter run
  over all 39 pages and 36 partials. `npm run build` passes (TypeScript 7 via tsc, 42 routes static).
  Next: parity script build/port/parity.py, then group by group.
- run 1: parity public + auth: 18 of 18 captures match (DOM and pixels, 1440 and 390, reduced motion). App served on 8796 (8794 is held on 127.0.0.1 by another process).
- run 1: parity creator 14/14 match. brand: fixed rows straight under <table> (converter adds tbody, as parsers do;
  React error 418 on brand-reports) and the cents written as one text node (the dotted settling underline restarted at
  a React text split); brand now matches. admin 32/34: commission picker's selected option came from a partial; converter
  fixed, needs rebuild. route-map.md and platform/README.md written; build/port/interactions.py and report.py written.
  Servers: static 8793; app on 8798 (8794 and 8796, 8797 hold leftover Node or other processes; see final message).
- run 1: walk-through fixes: toast race restored to the original behaviour (flagged), white-label Save action
  (was mislabelled Discord), walk-through script reads innerText and opens tabs first. Final gate running via
  build/port/run_all.py against the app on 8800; it writes parity-report.md.
- run 1 (end): final gate on the last build: 96 of 96 page captures match (DOM and pixels, 1440 and 390, no app console
  errors or hydration warnings); 52 of 52 interactions match; motion run of Home matches except the marquee offset at
  the instant of capture. parity-report.md written. Final `npm run build` passes. Review log updated.
  Resume at step 8 (inline stand-ins to lib/data), and Varun's call on the toast race (parity-open.md item 1).
- run 2: step 8 method: one page at a time, edit, `npm run build`, restart `npm run start -- -p 8850`, parity.py
  --only <page> (static on 8793). Shared pieces: components/ui/Money.tsx (raised cents), lib/placements.ts (names,
  icons), components/partials/Statement.tsx (summary row and document), LinkRow.tsx; lib/format gained dollars,
  linkParts, monthName, monthOnly. Text built as one string per text run, so no React text splits.
  Titles that name a stand-in record use generateMetadata from the same query.
- run 2: creator group moved: getCreator, getCreatorEarningsSummary, listCreatorPlacementEarnings,
  listCreatorLinkGroups, listCreatorStatementDocs, getCampaignInvite, listCreatorInvites. EarnTile's 14 window days
  now come from getCreatorEarnings. All six pages match at 1440 and 390, titles match.
- run 2: brand group moved: getBrand (BrandSummary), getReportingPeriod, listCampaignDetails, listApiKeys,
  getWeeklyReport, getMonthlyReport, getBrandInvite; getBrandOverview gained change30 and creatorCount. The overview's
  first paint (figure, tiles, placements) is computed from the overview series, the same numbers the behaviour
  redraws. Shared: PlacementBars (overview, placements, BrandCrop), CampaignHead, ApiKeys (was KeysHaverly),
  WindowDays (now data-driven; used by Home, brand overview, admin brand). Emails take their figures as props.
  All brand pages and views match, plus index, request-access, admin-brand, admin-settings, admin-reports.
- run 2: admin group moved: getAdminOverview, getCreatorCounts, listCampaignNamesWithCreators, countAllTrackingLinks,
  getInviteDraft, getStatementMonths, listCommissionRules, countUsers, getSyncAlerts, getCreatorStats,
  getStatementDoc, listAllApiKeys, getPlatformSettings, getDiscordPreview. Chip counts and filter options that the
  tables already hold are derived from them (lib/tables.ts). lib/overview.ts holds the overview totals (brand
  overview, admin brand, BrandCrop, white-label preview). Dialogs and sheets (invite creators, invite user, the three
  row sheets) read lib/data too. All 16 admin pages match at 1440 and 390 (statements needed one fix: the reset chip
  sits only in the opening month).
- run 2: public and auth moved: getHomeShowcase (Home's example sale and counter strip, also the sign-in panel and
  the 390 menu glimpse), getFormWeeks (the Form column's weeks, also read by the overview behaviour). All match.
- run 2: chrome moved: lib/data/chrome.ts (getAdminChrome, getBrandChrome, getCreatorChrome, listNotifications);
  layouts pass the data to the client chromes; components/chrome/ChromeParts.tsx draws notes and suggestions.
- run 2: toast race fixed in lib/client/toast.ts (a new message cancels the pending emptying); site/ untouched.
  interactions.py gained retry-toast and an INTENDED table (each intended difference has an app-side pass test).
- run 2: build/port/heads.py added to the gate (title, description, robots, theme-color, og:, twitter:). Home's
  twitter:card now set in metadata (it carried two). report.py lists intended differences and heads.
- run 2 (end): full gate on a clean build, app on 8850: 96 of 96 captures, 53 of 53 interactions (2 intended),
  heads 33 of 39 identical (the 6 are Next's additive tags, listed), motion run as known (marquee offset only;
  exact with it pinned). parity-report.md written. Servers stopped. Stage 12 has no unchecked steps left; next is
  Varun's review, then stage 13.
