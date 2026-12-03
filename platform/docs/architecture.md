# Architecture

How the AIC Creator Platform app is put together after stage 12b (idiomatic React). Read this before changing a
screen's behaviour; the README covers setup, scripts and where to change what.

## The shape of a screen

- **Pages are server components.** A page awaits its data from `lib/data`, then renders markup. Static parts stay
  on the server: headings, copy, tables' data, statements, emails.
- **Interaction lives in small client components**, as low in the tree as they can sit: a chart, a toggle, a
  table, a dialog's confirm button. Server-rendered markup is passed into them as children, so most of a screen
  never ships as client code.
- **Long pages are compositions.** Home is a list of sections in `app/(public)/_components`; the brand overview
  is `BrandOverview` with one component per section in `app/brand/_components`; a screen's own client parts sit
  in a co-located `_components/` folder.
- Internal links are plain anchors, so every route loads in full, as the static front end did (Home's load
  sequence runs from the head script). Moving to `next/link` is a stage 13 choice.

## Where state lives

| State                                                        | Where                                                                                        | Notes                                                                                                                                            |
| ------------------------------------------------------------ | -------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| A widget's own state (open, picked, hovered day, sort, step) | `useState` in the component that owns it                                                     | values derived during render, never stored twice                                                                                                 |
| The toast                                                    | `ToastProvider` (root layout), `useToast()`, `<ToastRegion>` placed by each layout           | each message cancels the timers of the one before it, so a fading toast can never empty a newer one (the stage 12 race)                          |
| Top bar panels, the drawer, notifications read, a sync retry | `ChromeProvider` (each app layout): `usePanels`, `useDrawer`, `useNotesRead`, `useSyncRetry` | shared by the chrome (a layout) and the screen (a page)                                                                                          |
| The brand's date range                                       | `DateRangeProvider` (brand layout): `useDateRange`, `useOfferDateRange`                      | the top bar shows its range button only while a screen that redraws for it is mounted                                                            |
| A table's filters, selection, row patches and export         | `TableBox` (around a toolbar and its tables)                                                 | chips, search, selects, ?status= and ?creator=; bulk Approve and Lock and review decisions patch rows; `OutsideTableBox` keeps a table out of it |
| A screen's dialogs                                           | `Dialogs` (around a page): `DialogOpen`, `ModalDialog`, `DialogConfirm`, `useDialogDone`     | which dialog is open and what it is about; confirmations other parts follow (Not connected, a revoked key)                                       |
| Form checks                                                  | `useFormCheck` (or `CheckedForm`, `StepForm`)                                                | rules by field name; fields stay uncontrolled and are read from the form                                                                         |
| The URL                                                      | `lib/hooks/useUrl.ts`: `useSearchParam`, `useHash`, `replaceSearch`, `replaceHash`           | ?view=, ?page=, ?step=, ?status=, ?creator=, ?month=, ?as=, ?closed, ?expired; hash tabs, views and dialogs                                      |

`useUrl` reads the URL through `useSyncExternalStore` with an empty server snapshot: every route is prerendered,
so the first client render matches the HTML, then follows the real URL. `useSearchParams` would need a Suspense
boundary on each static page and drop that part of the page from the prerendered HTML.

## The DOM, and the few places the app touches it directly

React renders everything a visitor sees. Refs are used for focus, measuring and native `<dialog>`, and a handful of
documented exceptions:

- `useScrollLock` sets `overflow` on `<html>` (it belongs to the root layout, not to the sheet that locks it).
- `HomeLoad` lifts the `is-loading` class the head script put on `<html>` before first paint.
- `CreatorMarquee` moves its track with a transform through a ref, once a frame (an animation, not state).
- `TopCreators` plays its re-rank slide with the Web Animations API on the row elements.
- `lib/client/files.ts`: the clipboard fallback and a file download each use a temporary element.
- Initial focus finds its target inside the component's own subtree (a panel's field, a dialog's first field,
  a step's heading), and `focusablesIn` lists a container's focusables for Tab cycling.

The `data-*` attributes still in the markup are styling hooks the stylesheet uses (`data-card`, `data-label`,
`data-reveal`, `data-steps`, `data-step-view`, `data-row`, `data-row-open`, `data-month-table`, `data-month-chips`,
`data-period-panel`, `data-role-brand`). Nothing reads them for behaviour.

## Component map

- **Providers** (`components/providers`): `ToastProvider`, `ChromeProvider`, `DateRangeProvider`.
- **Chrome** (`components/chrome`): `AdminChrome`, `BrandChrome`, `CreatorChrome`, `PublicHeader`, `BareHeader` and
  `PublicFooter` are server components composing the client parts: `Panels` (`AppTop`, `PanelTrigger`, `Panel`,
  `PanelScrim`), `SearchPanel`, `Notifications` (`Bell`, `NoteLists`), `RangePanel`, `Drawer`, `NavLink` (marks the
  current page), `Switcher`, `Status` (`SyncSlot`, `AdminViewBanner`), `PublicMenu`.
- **UI** (`components/ui`): `Dialog`/`SideSheet` (native `<dialog>`, focus trap and return), `Dialogs`, `Form`
  (`CheckedForm`, `CheckedInput`, `FieldError`, `FormConfirm`), `Steps` (onboarding, invite, request access,
  apply, password: `Steps`, `StepView`, `StepForm`, `StepButton`, `ConnectStep`, `StepItem`), `Tabs`
  (`Tab`, `TabPanel`), `HashViews`, `Seg` (the sliding toggle), `LineChart` (the SVG chart, drawn from data),
  `WindowBar` (`ReadableWindow`, the 14-day bar), `MidTrunc`, `CopyButton`, `RetryButton`, `SavedSwitch`,
  `SaveButton`, `ToastButton`, `Reveal`, `Money`/`Estimate`, `Icon`.
- **Tables** (`components/table`): `QuietTable` (server wrapper) renders `DataTable` (sort, filters through
  `TableBox`, `Paged`/`PageOf`/`Pager` for two-page lists, bulk select, row actions, CSV from data, the row side
  sheets in `RowSheets` configured by `sheets.ts`), `cells.tsx` (each cell type, its sheet form and its CSV text),
  `spec.ts` (the column model), `Views` (chips that swap whole tables), `StaticPager`, `Bars`.
- **Partials** (`components/partials`): pieces several screens share: `EarnTile`/`EarnChart`, `CopyLinkSheet`,
  `LinkRow`, `SocialAccounts`, `ApiKeys`/`KeyRow`, `DialogRevoke`, `DialogEmailPreview`, `DialogInviteCreators`,
  `DialogInviteUser`, `CsvExport`/`CsvExportCard`, `CampaignHead`/`SalesFigure`, `PlacementBars`, `Statement`,
  `BrandCrop`, `AuthPanel`.
- **Hooks** (`lib/hooks`): `useUrl`, `useMedia` (reduced motion, element size, window width), `useFocus` (roving
  focus, Tab cycle, Esc), `useFormCheck`, `useCopyToClipboard`, `useScrollLock`, `useViewSwap` (a figure that fades
  between views), `useInView`.
- **Pure modules** (`lib`): `overview.ts` (every brand overview figure for a view and range), `format.ts`,
  `tones.ts` (window bar tones and day labels), `tables.ts`, `cx.ts`.

## Where stage 13 plugs in

- **Data:** replace the bodies of the query functions in `lib/data` (`public.ts`, `brand.ts`, `creator.ts`,
  `admin.ts`, `chrome.ts`); keep each signature and return shape (`lib/types.ts`). Pages and components only format
  and place what they return.
- **Forms:** every form, dialog confirm and Save calls its server action in `lib/actions/forms.ts` through
  `submit()` (`lib/actions/index.ts`), and the screen moves on only when the answer is OK. Write to the database
  there; to show a server error, return `{ ok: false, error }` and render it where the form shows its checks.
- **State that should persist:** the confirmations `Dialogs` tracks, `TableBox` row patches (bulk Approve and
  Lock, review decisions), recipients added on brand reports and notifications read live in client state today;
  after an action succeeds, refresh from the server (`router.refresh()` or a revalidated query) instead.
- **Auth and roles:** `lib/auth.ts` `roleForEmail` and the `signIn` action; the stand-in ids in `lib/routes.ts`.
- **Sync:** `useSyncRetry` (ChromeProvider) only shows Syncing then Sync failed; call the real retry there.
