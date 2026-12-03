# Stage 12 parity report

Static front end (site/) against the Next.js port (platform/).

## Result per group

| Group | Captures | Match | Differences found |
|---|---|---|---|
| public | 12 | 12 | 0 |
| auth | 6 | 6 | 0 |
| creator | 14 | 14 | 0 |
| brand | 30 | 30 | 0 |
| admin | 34 | 34 | 0 |

### public

| Page | View | 1440 | 390 |
|---|---|---|---|
| index | - | match | match |
| request-access | - | match | match |
| apply | - | match | match |
| terms | - | match | match |
| privacy | - | match | match |
| 404 | - | match | match |

### auth

| Page | View | 1440 | 390 |
|---|---|---|---|
| sign-in | - | match | match |
| forgot-password | - | match | match |
| reset-password | - | match | match |

### creator

| Page | View | 1440 | 390 |
|---|---|---|---|
| creator-overview | - | match | match |
| creator-links | - | match | match |
| creator-statements | - | match | match |
| creator-profile | - | match | match |
| onboarding-creator | - | match | match |
| invite | - | match | match |
| invite | ?closed | match | match |

### brand

| Page | View | 1440 | 390 |
|---|---|---|---|
| brand-overview | - | match | match |
| brand-overview | ?view=settling | match | match |
| brand-overview | ?view=projected | match | match |
| brand-campaigns | - | match | match |
| brand-campaigns | #winter-glow | match | match |
| brand-campaigns | #holiday-sets | match | match |
| brand-campaigns | #retinol-launch | match | match |
| brand-creators | - | match | match |
| brand-creators | ?page=2 | match | match |
| brand-placements | - | match | match |
| brand-links | - | match | match |
| brand-reports | - | match | match |
| brand-settings | - | match | match |
| onboarding-brand | - | match | match |
| onboarding-brand | ?step=2 | match | match |

### admin

| Page | View | 1440 | 390 |
|---|---|---|---|
| admin-overview | - | match | match |
| admin-brands | - | match | match |
| admin-brand | - | match | match |
| admin-creators | - | match | match |
| admin-creator | - | match | match |
| admin-applications | - | match | match |
| admin-campaigns | - | match | match |
| admin-links | - | match | match |
| admin-commissions | - | match | match |
| admin-statements | - | match | match |
| admin-statements | ?month=2026-11 | match | match |
| admin-statement | - | match | match |
| admin-reports | - | match | match |
| admin-analytics | - | match | match |
| admin-users | - | match | match |
| admin-sync | - | match | match |
| admin-settings | - | match | match |

## Interactions (53 of 53 pass, 2 of them intended differences)

| Interaction | Result |
|---|---|
| overview-views | match |
| overview-scrub | match |
| overview-range | match |
| overview-places | match |
| overview-export | match |
| home-demo | match |
| home-line | match |
| home-window | match |
| public-menu-390 | match |
| earn-scrub | match |
| creator-tabbar-390 | match |
| creator-copy | match |
| table-copy | match |
| row-sheet | match |
| sort-and-search | match |
| chips | match |
| chip-from-link | match |
| bulk | match |
| export-table | match |
| csv-cards | match |
| csv-cards-brand | match |
| dialog-add-brand | match |
| dialog-hash | match |
| campaign-chain | match |
| panels-search | match |
| panels-notes | match |
| switcher | match |
| drawer-390 | match |
| admin-view | match |
| tabs | match |
| tabs-hash | match |
| retry | intended difference, app passes its check |
| retry-toast | intended difference, app passes its check |
| review | match |
| rules | match |
| statement-adjust | match |
| period | match |
| whitelabel | match |
| keys | match |
| recipient | match |
| email-preview | match |
| signin-error | match |
| signin-admin | match |
| signin-brand | match |
| signin-creator | match |
| pw-toggle | match |
| onboard-creator | match |
| onboard-brand-connect | match |
| social-add | match |
| invite-accept | match |
| creator-link-filter | match |
| hash-views | match |
| disconnect | match |

### Intended differences

- **retry**: toast race fixed in platform/ (Studio lead's call, run 2): after Retry now, the app still shows Sync failed at 2.7s; the static front end has already emptied it.
  - step 5: static `(empty)`, app `Sync failed`
- **retry-toast**: toast race fixed in platform/: Sync failed stays up its full 2.4s, then the toast leaves; the static front end shows an empty pill from 2.7s to 4.8s.
  - step 2: static `(empty)`, app `Sync failed`
  - step 4: static `(empty)`, app `Sync failed`

## Heads (33 of 39 identical)

`build/port/heads.py` compares title, description, robots, theme-color and the og: and twitter: tags.

- index: og:image static ['assets/images/og/og-home.jpg'], app ['/images/og/og-home.jpg']; twitter:description static None, app ['Creator sales on Amazon, tracked to the payout. A tracking link for every creator, campaign and placement.']; twitter:title static None, app ['AIC Creator Platform']
- request-access: twitter:card static None, app ['summary']; twitter:description static None, app ['For Amazon brands and agencies. Track creator sales by creator, campaign and placement, from the tracking link to the monthly statement.']; twitter:title static None, app ['Request access: AIC Creator Platform']
- apply: twitter:card static None, app ['summary']; twitter:description static None, app ['Tell AIC where you post and how you send people to Amazon. Approved creators can join brand campaigns and get a tracking link for each placement.']; twitter:title static None, app ['Apply as a creator: AIC Creator Platform']
- terms: twitter:card static None, app ['summary']; twitter:description static None, app ['How AIC Creator Platform works for admins, brands and creators.']; twitter:title static None, app ['Terms of use: AIC Creator Platform']
- privacy: twitter:card static None, app ['summary']; twitter:description static None, app ['What AIC Creator Platform collects, who can see it, and why.']; twitter:title static None, app ['Privacy: AIC Creator Platform']
- 404: og:description static None, app ['The link may be wrong, or the page has moved.']; og:title static None, app ["This page doesn't exist: AIC Creator Platform"]; robots static ['noindex'], app ['noindex', 'noindex']; twitter:card static None, app ['summary']; twitter:description static None, app ['The link may be wrong, or the page has moved.']; twitter:title static None, app ["This page doesn't exist: AIC Creator Platform"]

## How parity was checked
- Static reference: `python -m http.server 8793 --directory site`. App: `npm run build`, then `npm run start -- -p <port>`.
- `build/port/parity.py`: every page and its hash or query views, at 1440x900 and 390x844, on both servers. Scrollbar
  hidden, the page scrolled top to bottom and back before each full-page capture (evals/lessons.md 1 and 2), PNG widths
  checked. Compared: a canonical DOM of the whole body (tags, sorted attributes, collapsed text; old `.html` links and
  asset paths mapped to the new routes) and the screenshots pixel by pixel. App console errors, warnings and page errors
  (hydration included) fail a capture.
- Captures run with reduced motion so they are deterministic (no load sequence, reveals shown, marquee still).
- Motion on, Home (`parity.py --motion --only index`, results-public-motion.json): after the load sequence, reveals
  and hero thread have run, the one difference at either width is the creator strip's marquee offset at the instant
  of capture (run 2: translate3d -21.61px against -22.8px at 1440, confined to the strip's box; -10.8px against
  -10.81px at 390, pixels identical). The marquee moves 72px a second. Run again with the marquee's transform pinned
  at 0 on both sides, Home matches DOM and pixels exactly at 1440 and 390. Not a difference in behaviour.
- `build/port/interactions.py`: the same steps on both servers, then text, ARIA and hidden states, open dialogs, focus,
  downloads (file name and content), the clipboard and where a submit lands are compared.

## Framework differences accepted as parity
- Next puts one empty `<div hidden>` first in the body (its metadata outlet). The DOM check skips it; it renders nothing.
- Next adds its own scripts and `next-route-announcer` at the end of the body; the DOM check skips scripts and that element.
- The 404 route answers with status 404 (the static check loaded 404.html directly, status 200). The browser logs the
  document's 404; the check exempts that one message on that one route.
- Head: same title, description, robots, theme colour, favicons and font preloads on every page (Heads, below). Home's
  og:image tags are written in the page because the metadata API would resolve a relative image against a made-up origin
  without SITE_URL; the image moved with the assets (assets/images/og to /images/og).
- Next derives twitter:card, twitter:title and twitter:description from openGraph on the public pages that set it,
  and on the 404 adds og:title and og:description from its title and a second, identical robots noindex. They repeat
  what the page already says; the static pages simply did not carry them. Home sets its card in metadata
  (summary_large_image), so it has one twitter:card, not two (fixed in run 2).

## Run 2 (2026-12-03): what changed and what is still open

1. **Toast race: fixed in platform/ only (Studio lead's call).** In the static global.js, a new toast arriving while
   the previous one fades (Retry now: "Syncing", then "Sync failed" at 2.4s) was emptied 300ms later by the old fade,
   so "Sync failed" showed for 0.3s and an empty pill stayed up to 4.8s. lib/client/toast.ts now cancels the pending
   emptying when a new message arrives. site/ is untouched and keeps the old behaviour, so `retry` and the new
   `retry-toast` (the toast read at 2.55s, 3.05s, 4.55s and 5.35s after the click) are recorded as intended
   differences. Each has its own pass test on the app side: "Sync failed" up at all three reads, then gone, with no
   empty pill. Both pass.
2. **Stand-in figures out of the page JSX: done (progress.md step 8).** Every page, the partials they compose
   (earnings tile, statement documents, link rows, email reports, dialogs, row sheets, API keys, the overview crop and
   the sign-in cards) and the four chromes (sidebar counts, workspace names, campaigns, search suggestions,
   notifications, account) now get names, figures, dates and links from lib/data query functions. Figures that can
   be worked out from data already there are worked out (the brand overview's first paint from its series, chip counts
   and filter options from their tables), so the screens cannot disagree with each other. After each page moved,
   `parity.py --only <page>` matched at 1440 and 390, and titles were checked. heads.py shows every app page's title
   and description word for word as before. What stays in the JSX on purpose: interface copy, the fixed product
   vocabulary (the three placement names in filter menus and placement tiles, role names), table column specs, the
   status labels of fixed states that have only one designed look (the Amazon Ads API "Approved" pill, the brand
   detail's "Connected"), and the footer's "© 2026 AIC".
3. **Text nodes between block elements (unchanged from run 1).** Where the old markup had line breaks between two
   block elements, the JSX has no whitespace text node. It renders identically, and `innerText` matches; only raw
   `textContent` differs by those spaces.
4. **Head tags Next adds (found by the new head check, run 2).** On the public pages Next derives twitter:card,
   twitter:title and twitter:description from openGraph, and on the 404 adds og:title, og:description and a second,
   identical robots noindex. They repeat what each page already says. Home carried two twitter:card tags
   (summary_large_image written by hand, plus Next's summary); it now sets the card in its metadata, so it has one.
5. **Local servers.** Run 2 served the static reference on 8793 and the app on 8850, and stopped both at the end
   (the app's node.exe confirmed by curl as the AIC app, then stopped by PID). Run 1's leftovers on 8796 to 8800 were
   no longer listening when run 2 started. 8765, 8794, 8811 and 8841 are held by processes outside this project and
   were left alone.

