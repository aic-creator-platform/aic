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
