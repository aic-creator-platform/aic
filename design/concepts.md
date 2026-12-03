# AIC Creator Platform: concepts (art direction phase A)

Art Director, 2026-12-02. For Varun (or the Chief Officer standing in) at checkpoint 2a. Pick a concept, a type pairing and a palette in prototype/audition.html, or write your own.

## What this rests on
- Read: brief.md including "Varun's answers", references/picks.md including "Art Director: watch", references/cards.md, taste/signature.md, anti-slop.md, rubric.md, critic-rulings.md, ideas.md (empty so far), evals/lessons.md.
- Deconstructions written today, one at a time, in references/deconstruct/: mercury-demo.md (primary, whole app), ramp-home.md, plausible-dashboard.md, opta-table.md, fotmob-table.md, kit-creator.md, keel-overview.md, worth-queue.md.
- assets/ is empty. There is no logo, no palette, no photos or video, no copy and no domain. The wordmark is a typeset "AIC". Stand-in media is now in prototype/assets/images/ (8 creator portraits, 4 unbranded product shots, all Unsplash Licence, sources in prototype/assets/images/sources.md).
- Lens, lens-staging and the client's Loom videos were not opened. On demo.mercury.com nothing was submitted and Open account was never clicked.

## What every concept keeps
The concepts differ in the idea that leads each screen. They share one product system, so whichever wins, the build stays one identity:
- Mercury's app system: a 220px sidebar with grouped navigation and counts, a 40px top bar, white tiles with a hairline at 10% of one ink colour and a 12px radius, no tile shadows, every grey made from that one ink at 6, 10, 16 and 22%, tabular figures with cents set smaller and raised, money in green, red only for failures and refunds, instant hovers except the sidebar (160ms), and a quiet table (40px sticky head, hairline rows, no zebra).
- The accent covers about 1% of an app screen, as on Mercury. Calls to action are the deep tone on light grounds. The bright accent appears only as a fill or on dark.
- Public Home follows Ramp's structure: a quiet bar nav, a left-aligned two-row headline, then a wide hairline panel on a 12px dot field holding AIC's own screens as live HTML windows, and a counter strip on the first screen that docks under the panel.
- The 14-day window shows on every money screen, in the offer's own words: "Attribution uses a 14 day window, so sales figures keep updating for two weeks after each click." Settling figures always look different from final ones, and refunds appear as adjustments.
- Stand-in brands are typeset names (Lumen Skin, Northfield Naturals). Creators have stock portraits on leaderboards, profiles and invites, with initials only in dense tables.

## Concept 1: Money that settles
The one thing this platform has to be honest about is time. Amazon keeps updating a sale for 14 days after the click, refunds land later still, and a month only counts once its statement is locked. So every figure on every screen carries its state, and the interface shows money hardening from settling to final to locked. One grammar runs through all three roles: settling amounts sit in the lighter ink with a fine dotted underline and a day count ("day 9 of 14"), final amounts are solid ink, locked amounts gain a small lock. In the first five seconds a brand or a creator should feel calm certainty: they can see at once which part of a number they can rely on and when the rest will firm up. The Home hero tells one sale's life as Ramp's collage, rebuilt in AIC's screens: a link chip copied, a purchase attributed and marked "Settling, day 3 of 14", then the same sale counted as final, then an October statement with a Locked pill.
- Brand overview at 1440: the Keel-scale headline figure for sales in the last 30 days, with the still-settling share muted inside it and spelled out under it. A 14-segment window bar sits under the figure, oldest day solid, newest day pale. Then the six funnel tiles (clicks, detail page views, add-to-carts, purchases, units, sales) that switch the chart, and the Final, Settling and Projected toggle from Opta. The chart's last 14 days are drawn dotted over a paler fill.
- Creator overview at 390: the welcome line, one primary pill (Copy a link), then the earnings tile with commission and retainer split and the settling share, then one row per placement with right-aligned earnings, then the November statement row with "Settling until Dec 14".
- Why it fits: the 14-day window is the client's own stated design ask, and the statement and payout loop (approve, lock, export) follows the same grammar.

## Concept 2: The standings
For a brand, 200 creators across three placements is a roster in a season. For a creator, the question is how they are doing this month and which placement is in form. This concept reads the platform like a well-made sports table: ranked rows, six weeks of form, weekly movement, and splits by placement. It makes a 200-row creator list scannable at a glance and gives creators a reason to open the app on their phone. In the first five seconds a brand should feel momentum: who is carrying this campaign right now, and who is fading. The Home hero is the standings table itself, a top-creators list with portraits and form pills that re-sorts once on load (FLIP, 0.3s) as the placement chip changes from All to ManyChat, with the portrait proof strip from Kit lower on the page.
- Brand overview at 1440: a smaller headline figure, then the top-creators leaderboard leads the page: rank, a left-edge tier bar for the top 10%, portrait, form pills for the last six weeks against target, movement since last week, clicks, sales, and placement chips (All, ManyChat, Facebook bio button, Link-in-bio). Beside it, placements ranked with value bars.
- Creator overview at 390: a profile card (portrait, handles, Confirmed pill), then their own form by placement over six weeks and their earnings. Creators never see other creators' figures. The board is brand-side only, because of data separation.
- Risk: a league table can make money screens feel like a game. Statements and payouts would stay in the calm Mercury register, so the energy lives on the overviews only.

## Concept 3: Follow the link
Attribution is a chain. Each creator gets one tracking link per brand, campaign and placement, then come a click, a detail page view, an add-to-cart, a purchase, and a commission. This concept makes the link the product's signature object and draws each placement's funnel as a route of six stations, with the drop between stations visible. Everything on every screen can be traced back to the link that earned it. In the first five seconds a visitor should feel clarity: nothing gets lost between the post and the payout. The Home hero sets one link chip at the start of the collage. It is copied (the chip says "Copied"), and the windows trace its route: a ManyChat DM sent, a detail page view, an add-to-cart, a purchase, and the commission credited to the creator.
- Brand overview at 1440: the headline figure, then three stacked routes, one per placement, each with its six station counts in tabular figures and a band that narrows from clicks to sales. Selecting a route filters the chart and the creator list beneath.
- Creator overview at 390: links first. Three large link chips, one per placement, each with Copy, its clicks and its earnings, then the earnings total, then the route for the chosen link drawn top to bottom.
- Why it fits: the client's priority 2 is "creator onboarding and tracking link generation", and a creator's first job in the app is copying the right link.

## Recommendation
Concept 1. It answers the client's clearest design requirement (the 14-day window, shown clearly), suits the money screens that carry the most risk (statements, refunds as adjustments, payout locks), and is the most natural fit for Mercury's calm. Concept 3's link chip and Concept 2's leaderboard survive inside Concept 1 as components, so nothing the client asked for is lost.

## Type pairings (licence status)
Shown side by side in the audition, each with the Home headline and an app sample (figure, rows, link chip).
1. The reference's own approach: Mercury's Arcadia Display at 380 for titles and the big figure, Arcadia Text at 400 for the UI, and no mono. The Home donor, Ramp, sets one weight of Lausanne at 64/64. Arcadia is Mercury's own face, with an unknown licence. Lausanne is commercial. Neither can ship. They are shown only as crops of our own screenshots.
2. Closest free substitute: Host Grotesk (Element Type, SIL Open Font Licence via Google Fonts), a variable font from 300 to 800. Light 360 for display and figures, 400 for the UI, 600 for stress. It is uniwidth: every weight has the same advance width and its digits are equal width, so figures never shift when a row is hovered or bolded. Of fourteen free faces tried, it came closest to Arcadia's width and calm.
3. Alternative: Spline Sans with Spline Sans Mono (both SIL Open Font Licence via Google Fonts). Spline Sans from 340 to 650 for headlines and UI. The mono sets tracking links, table figures and the small caps labels inside UI cards (picks Watch 2 allows that). It has more character than pairing 2 and suits Concept 3 best.
Rejected after testing: Schibsted Grotesk (its tabular commas break), Geologica (runs heavy), Onest (wide tabular digits), Inter, Roboto and system-ui (generic, ruled out by the picks), Geist and Instrument Sans (common AI defaults). Licences were checked against the Google Fonts listing and Fontsource (OFL-1.1). The licence files themselves were not read.

## Palettes
There is no logo, so the skill's "palette from the logo's pixels" cannot apply. Each palette keeps Varun's five-part structure from Acrylic Pros (an accent for highlights, a deep tone for calls to action, a near-black for text, white, and a warm cream) and Mercury's system (one ink at alphas, about 1% accent, green for money in). All three are white-label tokens. Full swatches and contrast ratios are in the audition.
1. Pine: accent #4CC38A, deep #14432F, text #101A15, cream #F5F3EC. Green is the colour of settled money, so in this palette the brand and "money in" share a hue on purpose.
2. Marigold: accent #F2B33D, deep #1D2430, text #12151C, cream #FAF6EC. A highlighter on a ledger: ink buttons, with marigold only as a fill behind ink text (selected tile, live dot, the creator's own row).
3. Tide: accent #2BA8E8, deep #0E2E4E, text #0B1622, cream #F4F3EE. The closest to Varun's own Acrylic structure (bright accent, navy, near-black blue) and to the blue social world creators work in. The hue is about 200 degrees, well clear of Mercury's violet.
All three bright accents are under 3:1 on white (2.2, 1.9, 2.7), so they never carry text or lines on white. Lines, links and the focus ring use each palette's darker accent shade or the deep tone (all 5.6:1 or better).

## Conflicts resolved, for Varun
1. Palette source. Varun's answers ruled "a palette from the chosen reference", picks Watch 1 says "never from these references", and the skill says "from the logo's own pixels" when there is no logo. I took Mercury's palette system (how colour is used) with new AIC hues (which colours), in Varun's five-part structure.
2. Cents. Mercury raises the cents at 0.73em in the same colour. Keel keeps them full size and greys them. The overview's headline figure follows Keel, the section it was picked for, with the raised size kept so one figure style runs everywhere. Every other amount follows Mercury.
3. Public navigation. Varun's floating three-pill header is "V+R, unsplit", and Ramp, the Home donor, uses a quiet 62px bar. I followed Ramp and kept Varun's V rule that the nav stays quiet.
4. Home hero layout. Varun's V hero is a centred headline over full-screen client video. There is no client video, and Ramp, named for Home, sets the headline left above a product panel. The layout follows Ramp. The headline stresses with weight, not colour, so Ramp's colour change inside headlines and its full-stop headlines are dropped.
5. Hero media. Ramp's collage is a 13-second pre-rendered video. Ours is live HTML windows. They stay sharp at any width, swap with white-label tokens, and need no video we cannot supply.
6. Status pills. Mercury uses an outline pill. Worth, picked for the pill set, uses a tinted pill with a dot. Pills follow Worth. Worth has no locked state, so Locked is new: the deep tone filled, with a lock glyph.
7. Counter strip. Ramp's figures tick by small random steps, which is live-number theatre. Ours show real platform totals and change only when a sync lands.
8. Motion. Varun's long reveals (V+R, unsplit) are allowed on the public pages. The app follows Mercury's instant hovers, plus the few measured tweens the donors justify (Opta's 0.2s toggle, a 0.3s FLIP sort, FotMob's 0.5s expo-out chip fill). Kit's marquee ignores reduced motion. Ours stops.
9. Creator phone navigation. Mercury collapses its sidebar into a hamburger drawer at 390. The brief's technique list suggests a bottom tab bar for creators. The audition follows Mercury (the primary wins on layout). A bottom bar is decision 4 below.

## Decisions for Varun
1. Concept: 1, 2 or 3, or your own idea.
2. Type: pairing 2 (Host Grotesk) or 3 (Spline Sans with its mono).
3. Palette: Pine, Marigold or Tide.
4. Creator app on phones: Mercury's hamburger drawer, or a bottom tab bar (Home, Links, Statements, Profile)?
5. Should the public Home exist as a full marketing page at launch? The rulings say a compact Home with a creators section. The client listed public pages last.

## What I could not check, or guessed
- Arcadia and Lausanne licences are unknown or commercial. Their letterforms were judged from our screenshots only.
- Keel and Worth are images, so every value from them is an estimate. Kit's creator card is a baked image, so its card values are estimates too. Only Kit's proof strip was measured live.
- The 390 views of every reference were desktop Chromium at 390 wide, not a phone with touch.
- Mercury's prefers-reduced-motion handling, skeleton states and the drawer's travel curve were not observed.
- Stand-in figures, names, handles and campaign names are invented for the audition and go on the swap list. Nothing in them is a client fact.
- The headline in the audition ("See which creators sell, then pay them right") is a working line for judging type. Final copy comes from the copywriter.
- Two stray screenshots sit in references/deconstruct/mercury-demo/ (_tmp-top.png and home-390-with-tour.png). The deconstructor could not delete them. They are harmless.
