# Stage 12b refactor: progress

Brief: build/refactor/brief.md. App: platform/. Scratch: build/refactor/.
Resume rule: read this file top to bottom, then carry on from the first unchecked step.

## Approach (run 1, 2026-12-03)
- Baseline is the current app itself (site/ is retired). build/refactor/capture.py captures every route and variant
  at 1440x900 and 390x844 (reduced motion, scrollbar hidden, scrolled top to bottom and back), full-page PNG plus a
  visible-text and ARIA outline (data-* attributes left out, since they are what the refactor removes).
  build/refactor/states.py drives the key interactions with selectors that survive the refactor (roles, text, ids,
  classes) and saves a viewport PNG and readouts per state. compare.py diffs a run against baseline/ pixel by pixel.
- data-* attributes that globals.css styles on stay as markup (they are rendering, not behaviour):
  data-card, data-label (attr() in CSS), data-reveal, data-step-view, data-steps, data-row-open, data-row,
  data-month-chips, data-month-table, data-period-panel, data-role-brand. Check the exact CSS rule before removing any.
- Whitespace: `{" "}` spacers are removed only where the parent is flex/grid or both neighbours are block-level;
  build/refactor/spacers.json (from the baseline DOM) lists the parent/neighbour contexts where whitespace renders.
- Shared client pieces live in components/ui (Dialog, SideSheet, Tabs, CopyButton...), components/table (DataTable),
  components/providers (Toast, DateRange, Panels), with hooks in lib/hooks.

## How to check a change (after `npm run build`)
  npm run start -- -p 8871 -H 127.0.0.1                      (from platform/, background; stop it by PID afterwards)
  python build/refactor/capture.py --port 8871 --out after [--only /brand,/brand/creators]
  python build/refactor/states.py  --port 8871 --out after [--only bo-views,table-sort]
  python build/refactor/motion.py  --port 8871 --out after
  python build/refactor/compare.py after [--kind states|motion] [--only name] [--quiet]
compare.py counts a pixel only above 10 levels per channel (two captures of one build differ by up to 8 in antialiasing).
Baseline server: port 8870 (the pre-refactor build). It must be stopped once the refactor build replaces .next.

## Facts found in step 1
- No `{" "}` spacer renders anywhere: every container with whitespace between inline-level children is flex or grid
  whenever it shows (spacers.py; the 8 "renders" hits are containers that are display:none at capture time:
  .m-bulk, hidden .m-chips, .o-topCreators__chips and .o-siteHeader__links at 390). Spaces next to literal text
  are part of the text and stay.
- The e2e dialog focus-trap test fails on the baseline: native showModal lets Tab leave to the browser chrome. The
  brief asks Dialog for a focus trap, so this is the one test expected to turn green only after the refactor.
- Everything else in e2e (108 tests) passes on the baseline.

## Steps
- [x] 1a Baseline: build current app, capture routes (124), states (149 entries, 141 PNGs) and Home motion (4) into
      build/refactor/baseline/; repeat runs match exactly (routes 124/124, states 149/149, motion 4/4)
- [x] 1b Tooling: .prettierrc, .prettierignore, package.json scripts, playwright.config.ts
- [x] 1c e2e suite in tests/e2e/ (routes, brand-overview, tables, flows): 108 of 109 pass on the baseline
- [x] 2 Shared pieces (written, typecheck clean; proven per group below):
      lib/hooks: useUrl (search param, hash via useSyncExternalStore), useMedia (reduced motion, element size,
      window width), useFocus (roving focus, Tab cycle, Esc), useCopyToClipboard, useFormCheck, useScrollLock;
      lib/client/files.ts (copyText, downloadText, toCsv); lib/cx.ts; lib/tones.ts; lib/actions/index.ts (fieldsOf,
      submit); providers: ToastProvider (+ToastRegion), ChromeProvider (panels, drawer, notes read, sync retry),
      DateRangeProvider; ui: Dialog/DialogClose/DialogX/SideSheet, Tabs/Tab/TabPanel, MidTrunc, Money/Estimate,
      CopyButton, Seg, LineChart; table: spec.ts, cells.tsx, DataTable, TableBox (+TableChip, TableSearch,
      TableSelect, ExportCsvButton, BulkCount, ClearSelection), Paged/PageOf/Pager, RowSheets, sheets.ts (server
      configs), QuietTable (server wrapper).
- [x] 3 Chrome: AdminChrome, BrandChrome, CreatorChrome, PublicHeader, BareHeader are server components composing
      client pieces (Panels, SearchPanel, Notifications, RangePanel, Drawer, NavLink, Switcher, Status, PublicMenu);
      layouts wrap ChromeProvider (+DateRangeProvider for brand); root layout wraps ToastProvider.
- [x] 4a Brand screens: overview (app/brand/_components: BrandOverview, OverviewFigure, FunnelTiles, OverviewChart,
      PlacementTile, TopCreators; figures in lib/overview.ts overviewFor), campaigns (HashViews, Tabs, Paged,
      SalesFigure), creators (TableBox, Paged), links, placements, reports (Recipients, CsvExportCard,
      SavedSwitch, DialogEmailPreview), settings (Tabs, Dialogs, ConnectionPill, KeyRow, DialogRevoke).
      Routes: 34 of 34 pixel-identical; outline differences are only the row sheets now living in their tables,
      the seg's style="--i:0", controlled-field value/selected (normalised in compare.py) and name="email" on the
      recipient field. States: 50 of 51 exact (readouts included); panels-search--typed differs by 6 px of focus
      ring antialiasing (left edge of the search field), to recheck at the gate. e2e brand tests pass.
- [x] 4b Creator screens: overview (CopyLinkSheet in Dialogs, EarnTile + EarnChart), links, statements (Tabs),
      profile (ProfileForm, SocialAccounts, PlaceTiles). LinkRow is a client component (CopyButton render prop).
      Routes 8 of 8 pixel-identical (outline: the sheet's id="copy-link"); states 15 of 15 exact.
      Lesson: `{' '}` before text splits a text run and shifts the rest of the line by a subpixel; write the space
      inside the string ({' of it is still settling…'}). Recheck after Prettier, which can add `{' '}` at breaks.
- [x] 4c Admin screens (16): overview (RetryButton, ReadableWindow), brands (TableBox search, add-brand CheckedForm
      dialog), brand detail (Tabs, DialogInviteUser + RoleFields, keys), creators (Views/ViewChip/ViewPanel,
      CreatorsBulk, export, selects, three sheet configs), creator detail, applications (Review: row action, patches
      Status/__noAction/__decided, focus on the row's name), campaigns (chips, create-campaign FormConfirm then
      invite-creators with native focus), links, commissions (CommissionRules), statements (Statements: month,
      per-month chips, bulk approve/lock via TableBox.statusOf, FinanceExport), statement detail (StatementView:
      tabs, crumb month, adjustments and total, approve payout), reports, analytics (TrendPeriods), users, sync
      (SyncAlerts), settings (WhiteLabel, SubscriptionHook, ToastButton, create-key). New shared: StaticPager,
      Views, TableActive, TableBox.registerRows/statusOf, SaveButton, ToastButton, InviteCreatorsForm; Dialogs.show
      takes a native-focus flag (hash and chained dialogs); DataTable patches reach the extra pill column and its
      row-name focus waits a frame for a closing dialog's own focus restore; windowDayLabel moved to lib/tones.ts.
      Routes 54 of 54 pixel-identical (outline: moved sheets, hidden chip groups' pressed state, controlled values,
      seg style). States: every admin, brand and creator scenario exact (115 of 117) except export-table (intended:
      the CSV no longer carries avatar initials, "RD Rafe Donnelly" is now "Rafe Donnelly") and panels-search--typed
      (6 px focus ring, from 4a). e2e tables/dialog/chrome/admin: 52 of 52, focus trap included.
      Intended small differences: the statement crumb month also follows keyboard tab changes (old: clicks only);
      Cancel on the decline dialog returns focus to the row's Review button (old: nowhere).
- [x] 4d Public and Home: Home split into app/(public)/_components (homeData.ts loader; HomeHero, HowItWorks,
      ForBrands, ForCreators, AskBand server sections; client HomeLoad (lifts html.is-loading after fonts or 900ms,
      two frames later), HeroThread (IO 0.6, not before 1.3s, delays from state), CounterStrip (rAF-throttled
      docking), CreatorMarquee (copies rendered by React only with motion; rAF loop writes the track transform via a
      ref), BrandCardDemo (useViewSwap + Seg + ReadableWindow, reuses SalesFigure's FigureMore/VIEWS/FIGURE_LABEL),
      FourteenDayLine (scrub classes and delays from state, roving focus)); new shared: components/ui/Reveal,
      lib/hooks/useInView (useInViewOnce), useMotionAllowed in useMedia (server says no motion). Terms, privacy, 404
      and PublicFooter cleaned (headers, spacers, fragments). Deleted orphans WindowDays, CreatorStrip, Days3Of14,
      DaysAgedTd.tsx. Routes 8 of 8 pixel-identical (outline: mini-chart svgs gain aria-hidden/focusable inside
      aria-hidden crops, seg style --i:0, line figure class order is-final/is-inview); states 8 of 8 exact; motion
      4 of 4 exact (load flag, thread, strip docking, marquee copies/moving/pause). e2e: every route renders
      cleanly at 1440 and 390, the 404 and the public menu: 78 of 78.
- [x] 4e Forms and step flows: sign-in (SignInForm: error line + email focus, signIn action, location.assign;
      Show/Hide from state; hidden route anchors dropped), forgot and reset password (StepForm; ExpiredNote for
      ?expired), request access, apply (SocialAccounts replaces SocialRow and its <template>), invite (StepButton
      Accept, ToastButton Not now, ?closed), brand onboarding (ConnectStep: "Waiting for Amazon to confirm" until
      1.6s / 300ms reduced, ?step=2), creator onboarding (PickedLinkRow hides links for unpicked placements via
      StepForm `picks`). New shared components/ui/Steps.tsx: Steps (fromUrl), StepView (focus heading, scroll top),
      StepForm (useFormCheck through FormCheckProvider, now exported from Form.tsx), StepButton, ConnectStep,
      StepItem/StepSr (first paint kept until a move), useLeftOut. AuthPanel, AuthCreatorCard (MidTrunc), BrandCrop
      cleaned; SocialRow.tsx deleted. Routes 22 of 22 pixel-identical (outline: step headings carry tabindex=-1 from
      first paint, sign-in route anchors removed); states 24 of 24 exact; e2e for these screens 24 of 24.
      Old modules are now an island imported only by each other: components/client/Hook.tsx, components/chrome/
      Toast.tsx, components/chrome/useChrome.ts, lib/behaviours/*, lib/client/{dom,chart,forms,midTrunc,toast,bus}.ts
      and the send/FormActions shim at the end of lib/actions/index.ts. Keep lib/client/files.ts (live).
- [x] 5 Deleted lib/behaviours, components/client/Hook.tsx, components/chrome/{Toast,useChrome}, lib/client/{dom,bus,
      toast,chart,forms,midTrunc}.ts, components/table/CsvSource.tsx and the lib/actions send shim; CSS comments that
      named global.js now name the React components. README rewritten in place; docs/architecture.md added.
      Lint brought to 0/0 (React Compiler rules fixed in code: TableRow owns its refs, contexts pass callbacks or
      state setters instead of refs, drawer scrim state moved into ChromeProvider's open and close handlers).
- [x] 6 Full gate on the final build: npm run check passes (lint 0 errors, 0 warnings); e2e 110 of 110; routes 124 of
      124 pixel-identical; states 147 of 149 (export-table intended, panels-search--typed 6 px focus ring); motion
      4 of 4; no console output anywhere. report.md written; review log entry added; servers stopped.

## Log
- after 4d: Hook is used only by sign-in, forgot/reset password, apply, request-access, invite, onboarding brand and
  creator (all 4e); the lib/actions `send` shim only by lib/behaviours (admin/flows/screen); SocialRow and
  SOCIAL_ROW_HTML only by apply and onboarding creator (SocialAccounts replaces them). Reveal is ready for
  request-access if it reveals anything.
- step 5 notes from 4c: deleted SheetAdminCreator/SheetAdminStatement/SheetBrandCreator/CommissionOptions;
  orphans left: components/partials/DaysAgedTd.tsx, Days3Of14.tsx; brand campaigns' DisabledPager and brand links'
  inline pager could use components/table/StaticPager.
- creator onboarding: `marked` removed from its LinkRows until 4e (rows for unpicked placements must hide again).
- TEMPORARY until step 5: `send()`/`FormActions` shim at the end of lib/actions/index.ts; <Dialogs> wrappers
  added inside the Hook main of admin/brands/[id], admin/reports, admin/settings (replace when converting).
- run 1: steps 2 and 3 written. Old Toast.tsx/useChrome.ts/lib/behaviours still on disk until step 5; unconverted
  pages lose chrome cross-talk meanwhile (checked group by group as each is converted).
- run 1: read brief, lessons, port tooling and every behaviour module; wrote this plan.
