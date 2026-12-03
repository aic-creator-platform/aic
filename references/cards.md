# Reference cards: AIC Creator Platform

Scout run 2026-12-02. Every finalist below passed the site-screener and was then visited by the Scout at 1440x900 and 390x844 (desktop Chromium with a 390 viewport, not a real phone; see evals/lessons.md, lesson 11). Fonts were read from computed styles and document.fonts. Licences are marked from the foundry where known; nothing was bought or downloaded.

Brief reminders that shaped every card: the client is buying a platform, so the in-app screens come first (brand overview at 1440, creator overview at 390), then a compact public Home with a creators section. Media is product UI, numbers, stock creator portraits and stock product photos. Fictional brands are typeset names, never invented logos. Palette and wordmark are white-label tokens.

## 1. Ramp (https://ramp.com)
- Found via: cross-niche (spend management, the business banking analogy), from the roundup searches "best SaaS websites that show real product UI 2026 roundup" and "best fintech website designs 2026 examples product-led"
- Role: primary candidate (ranked 1)
- What it is: the marketing site of a corporate card and finance platform. The hero is a collage of real product fragments on a dotted warm-grey panel: a purchase order matched to an invoice, a "Flagged for review" card, an invoice document and an "Auto-coding" card. A live counter strip is pinned to the bottom of the first screen ("Agents at work today" with running totals). Lower down, each product sits in a rounded card with its real UI inside (an accounting table with "Needs review", a "Cash & Treasury" panel with "Requires your approval").
- Fit with the brief:
  - Structure: hero, product panels, customers, partners, pricing, a clear Sign in next to See a demo and Get started. It has no section per audience and no public app to inspect (its demo sits behind a form), so the in-app depth comes from Mercury's demo.
  - Media: product UI and numbers only. The only photo-like asset is a rendered card in the 390 hero collage, which we would leave out.
  - Mood: precise, quick and confident on white, with one accent colour. Calm under a lot of data.
- What to take:
  - The hero as a collage of the client's own screens: an accepted invite, a tracking-link chip, a locked statement, a settling-sales card. These are the product's real states, framed in hairline windows.
  - The live counter strip as the media story: "clicks tracked this month", "sales attributed", "creators paid", in tabular figures.
  - Mono caps labels inside UI cards only ("Matched", "Flagged for review"), never as section eyebrows.
  - Product panels in rounded cards, each with a short heading and a working UI crop.
  - A mega-nav at 1440. At 390, a full-screen menu list with chevrons and stacked Sign in, See a demo and Get started buttons at the bottom.
  - The quiet hover: the accent button lightens over 0.3s (cubic-bezier .4,0,.2,1). No glow.
- How the client slots in: the typeset AIC wordmark replaces the logo. The lime accent becomes a token chosen at art direction. The collage shows AIC's brand overview, a creator's link list and a statement with stand-in figures, and small stock creator portraits sit in the cards.
- Risks:
  - Headlines end in full stops ("Time is money. Save both."). Several headings change colour inside the line (black, then grey). Varun's system stresses with weight, not colour, so rebuild those as a light and bold weight in one headline.
  - It is a big brand with a lot of AI-agent content, so keep only the structure and techniques.
  - Lausanne is commercial and would need a licence or a free substitute.
- Fonts: Lausanne (TWK Lausanne, Weltkern): commercial. Inter on some buttons and small paragraphs: free (OFL), generic, so do not carry it over. The hero h1 measured 64px/64px, weight 400, tracking -0.01px.
- Anti-slop: one design tell (headlines ending in a full stop) and one copy tell (an em dash in the hero subline). Otherwise clean.
- Estimated design quality and originality as a reference: 8 / 7
- Screens: references/screens/ramp-first.png, ramp-1440.png, ramp-panels.png, ramp-390.png, ramp-390-menu.png

## 2. Mercury demo (https://demo.mercury.com/dashboard)
- Found via: cross-niche (business banking). Mercury was named in roundup search 10, and the search "Mercury demo explore the product without signing up demo.mercury.com" confirmed that the demo is public and ungated.
- Role: primary candidate (ranked 2) for the in-app system. If Ramp is picked as primary, this is the first section donor for the app shell, tables and the phone dashboard.
- What it is: Mercury's real banking app, open to anyone, with stand-in data and a "Viewing as Admin" switch that changes the view to a teammate's. The marketing site, mercury.com, was killed at screening because its hero depends on a rendered landscape scene. This card covers the app only.
- Fit with the brief:
  - Structure: a sidebar app shell (grouped navigation, counts, bookmarks with balances), a top search bar, a row of action pills, a balance tile with chart and in and out deltas, and an accounts list. Transactions has saved views, filter chips (Date, Keyword, Amount), a totals strip (net change, money in, money out) above a dense table with status pills ("Failed"), category selects and Export all. There is a role switch, and a phone layout that works.
  - Media: UI and numbers only.
  - Mood: calm, warm and exact. The closest thing on the list to "calm under heavy data".
- What to take:
  - The shell grid: a sidebar about 220px wide, a switcher at the top (Banking, Payroll, Books maps to Admin, Brand, Creator), and grouped links with counts ("Tasks 11").
  - The role switch in the top bar as the admin's "view as brand" control. Only admins get it, as the brief says.
  - Cents set smaller than dollars ("$5,216,471.18"), which keeps money calm. It suits earnings and statements.
  - A totals strip above every table: settled, settling and adjustments above the statement lines.
  - A row hover tint of rgba(112,115,147,.06), saved views, and filter chips that open small menus.
  - The 390 stack: welcome line, one primary pill, the balance tile with chart, then the account list with right-aligned amounts. This maps one to one onto the creator overview (this month's earnings, then one line per placement).
- How the client slots in: AIC tokens replace Mercury's violet. The balance tile becomes "Sales this month" with the settling share marked. The accounts list becomes the placements list (ManyChat, Facebook bio button, link-in-bio). Transactions becomes attributed orders and statement lines, and the bookmark balances become pinned brands.
- Risks:
  - Arcadia is Mercury's own face, with its licence unknown. Expect to need a substitute.
  - The violet accent and lavender chart fill lean toward the purple-on-white tell, so the palette must come from AIC tokens, not from here.
  - A demo tour popup sits over the right side.
  - It gives nothing for the public Home.
- Fonts: Arcadia Display (h1 28px/36px, weight 380) and Arcadia Text (UI 16px, weight 360): unknown licence (custom to Mercury). Figures are not set tabular in the computed style (font-variant-numeric: normal).
- Anti-slop: clean (app UI).
- Estimated design quality and originality as a reference: 8 / 7
- Screens: references/screens/mercury-demo-first.png, mercury-demo-1440.png, mercury-demo-transactions.png, mercury-demo-390.png

## 3. Metronome (https://metronome.com)
- Found via: cross-niche (usage billing and invoicing, next door to statements and payouts). Added from studio knowledge after the early batches had a low pass rate.
- Role: primary candidate (ranked 3)
- What it is: the marketing site of a usage-based billing platform, now part of Stripe. It has a warm off-white ground (rgb 250,251,248), product rows where every visual is real billing UI (real-time usage with KPI figures and deltas, pricing tables, contract and commit cards), a testimonial nested inside each product card, a dark customer-proof band, and Login beside Contact sales.
- Fit with the brief:
  - Structure: hero, four product rows, case studies and sign-in. It has no section per audience and no public app.
  - Media: UI only.
  - Mood: calm and precise, the quietest of the three primaries.
- What to take:
  - Each product row inside one large rounded card, with the copy on one side and two overlapping UI cards on the other ("Tempo Inc" contract, "Katie Goodman" plan).
  - A testimonial inside the same card, in a darker inset, so proof sits next to the feature it proves.
  - Dark green table heads inside UI cards, and small "Paid" pills on a payment schedule. Both map onto statements and payout approval.
  - The 390 menu: a light sheet with chevron rows that drops over a blurred page.
- How the client slots in: AIC tokens replace the lime and green. The product rows become "Track every placement", "Pay creators right", "Lock the month" and "Report to brands", each with AIC's own screens. Stock creator portraits go in the testimonial insets.
- Risks:
  - The h1 ends in a full stop, and the hero body has an em dash.
  - Every row puts text left and visual right, which comes close to the heading-left, body-right default. Vary the rows.
  - The lime gradient panel behind the hero UI is generic. Leave it out.
  - It is corporate in tone. A cookie banner covers the lower first screen on load.
- Fonts: Saans (Displaay): commercial. h1 52px/60px weight 500, tracking -0.52px. Body 16px/25.6px.
- Anti-slop: one design tell (a full-stop headline) and one copy tell (an em dash).
- Estimated design quality and originality as a reference: 7 / 6
- Screens: references/screens/metronome-first.png, metronome-1440.png, metronome-390.png, metronome-390-menu.png

## 4. Plausible live dashboard (https://plausible.io/plausible.io)
- Found via: cross-niche (web analytics; close to "attribution analytics" in the brief's synonyms), from the search "web analytics public live demo dashboard no signup open source privacy analytics"
- Role: section donor for the brand overview's KPI tiles, chart and ranked tables
- What it is: Plausible's public, live dashboard of its own site.
- Fit with the brief:
  - Structure: a KPI tile row that doubles as the chart's tabs (the selected tile is tinted), a 28-day line chart, and two-up ranked tables with proportional bars behind each row.
  - Media: numbers only.
  - Mood: quick and calm.
- What to take:
  - KPI tiles as chart switches, each with a delta arrow and percentage. These become clicks, detail page views, add-to-carts, purchases, units and sales: the brief's funnel.
  - The chart tooltip ("Click to view day", "Right click to pin tooltip").
  - Ranked rows with a soft bar fill sized to the value. This gives the placements comparison and top creators by clicks without a heavy chart.
  - The live dot ("188 current visitors"), which becomes the sync status ("Synced 4 min ago").
  - At 390 the tiles fall into a two-column grid above a full-width chart.
- How the client slots in: AIC tokens and type replace the violet and the system font. The tiles show the brand's funnel, and the ranked rows show placements and creators.
- Risks: the type is the system-ui stack (generic) and the accent is violet, so take the layout only. The marketing page (plausible.io) was killed at screening.
- Fonts: ui-sans-serif, system-ui stack: free, but generic. Do not carry it over.
- Anti-slop: generic type (one tell, if the type were taken). The layout itself is clean.
- Estimated design quality and originality as a reference: 6 / 5
- Screens: references/screens/plausible-demo-first.png, plausible-demo-1440.png, plausible-demo-390.png

## 5. FotMob league table (https://www.fotmob.com/leagues/47/table/premier-league)
- Found via: cross-niche (sports stats and league tables). Studio knowledge.
- Role: section donor for the top-creators leaderboard, on desktop and phone
- What it is: a football stats web app. The league table is the part that matters here.
- Fit with the brief:
  - Structure: rank, crest, name, compact number columns, a run of form pills (W, D, L in green, red and grey squares), and a coloured bar at the row's left edge marking zones. Filter chips sit above the table (All, Home, Away, Last 5 matches, xG).
  - Media: small icons and numbers.
  - Mood: quick and clear.
- What to take:
  - Form pills as each creator's last six weeks (up, flat or down against target).
  - The left-edge zone bar for payout tiers or "top 10%".
  - Filter chips that become All, ManyChat, Facebook bio button and Link-in-bio.
  - The 390 table, which drops to three columns (PL, GD, PTS) with short names. That is the creator-side leaderboard on a phone.
  - On hover, a row gets a light grey fill and the name is underlined.
- How the client slots in: crests become stock creator portraits in small circles, and the columns become clicks, sales, units and earnings.
- Risks: GT Walsheim is commercial. The page carries ads and an app-install sheet at 390, which was dismissed with "Stay in browser". The content is football-specific.
- Fonts: walsheim (GT Walsheim, Grilli Type): commercial.
- Anti-slop: clean for the table. Ads clutter the page around it.
- Estimated design quality and originality as a reference: 7 / 6
- Screens: references/screens/fotmob-first.png, fotmob-league.png, fotmob-playerstats.png, fotmob-1440.png, fotmob-390.png

## 6. Opta Analyst league table (https://theanalyst.com/competition/premier-league/table)
- Found via: cross-niche (sports stats). Studio knowledge, screened in batch 8.
- Role: section donor for sortable leaderboard tables and for showing settling against final figures
- What it is: Opta's stats publication. Its league and power-ranking tables are the donor parts.
- Fit with the brief:
  - Structure: a segmented toggle (Actual, Expected, Predicted), a dark header row with a sort glyph on every column, every figure in a mono face, form pills, and a movement column (up 1, down 1). Total, Home and Away underline tabs sit to the right.
  - Media: numbers and small icons.
  - Mood: exact and editorial.
- What to take:
  - The Actual, Expected and Predicted toggle, which becomes Final, Settling (inside the 14-day window) and Projected. It is the clearest pattern found for "sales figures keep updating for two weeks".
  - Sort glyphs on every column head.
  - Mono figures in tables.
  - A movement column for weekly rank change among creators.
  - Total, Home and Away tabs as All placements against one placement.
  - At 390 the table scrolls sideways with short names fixed at the left.
- How the client slots in: AIC tokens replace the purple-black and magenta. The mono figures can stay if the chosen type system has a mono or a tabular cut.
- Risks: the site wears a purple-black and magenta scheme with a purple gradient band and ads. Its condensed caps headings would tip into oversized type if scaled up, and it is a busy news portal.
- Fonts: Big Shoulders Text: free (OFL). Lora: free (OFL). IBM Plex Mono for every table figure: free (OFL).
- Anti-slop: one tell in the page around the table (the purple gradient band). The table itself is clean.
- Estimated design quality and originality as a reference: 7 / 7
- Screens: references/screens/analyst-first.png, analyst-1440.png, analyst-390.png

## 7. Kit (https://kit.com)
- Found via: niche, adjacent business (creator tools: email for creators). Studio knowledge, screened in batch 7.
- Role: section donor for the creator side: the creators section on Home, and the creator profile and invite card
- What it is: the marketing site of an email platform for creators. Its product rows show real UI in large colour panels, and a strip of real creator portraits carries the proof ("trusted by 550,000+ creators").
- Fit with the brief:
  - Structure: the creator-facing parts the other finalists lack.
  - Media: creator portraits and product UI. We would use licensed stock portraits.
  - Mood: the warmest finalist toward creators.
- What to take:
  - The creator profile card: portrait, name, a one-line role, a "Confirmed" pill, social handles with follower counts, and three stat tiles beside it (emails sent, open rate, click rate). It maps straight onto the creator profile, the admin's creator detail and the campaign invite card.
  - The portrait proof strip for the creators section on Home.
  - Product UI framed inside one big rounded panel.
  - At 390, a full-screen menu with accordion rows and stacked buttons at the bottom.
- How the client slots in: stock creator portraits, a stand-in creator with ManyChat, Facebook and Instagram handles, and stats set to clicks, sales and earnings this month.
- Risks:
  - KitSansFont is Kit's own, so expect to need a substitute.
  - The blue and purple panels are loud.
  - An eyebrow with an icon sits above sections, and lower sections run heading-left, body-right.
  - At 390 the hero turns into a Wistia video.
- Fonts: KitSansFont (custom; h1 80px/76px, weight 500): unknown licence. Libre Franklin for body: free (OFL).
- Anti-slop: two mild tells (an eyebrow with an icon, and a heading-left, body-right section). The screener passed it as a section donor only, not as a whole site.
- Estimated design quality and originality as a reference: 7 / 6
- Screens: references/screens/kit-first.png, kit-1440.png, kit-creator-card.png, kit-390.png

## Image reference 1. Keel numbers-first overview (https://www.behance.net/gallery/256937035/Keel-Fintech-SaaS-Dashboard-UX-UI-Case-Study)
- Found via: Behance, search "fintech website redesign case study live"
- Credit: Maksym Trokoz
- Live site: none found. The project page has no outbound links. The mockup shows "keel.co", and the search "Keel cash forecasting platform small businesses keel.co" found nothing. It reads as a concept.
- Screen: references/screens/pin-keel.png
- What it shows: a dashboard overview on a laptop. One very large balance figure ("Projected Cash $422,525.82") with the cents in grey, a row of four KPI tiles with small coloured deltas, a "Financial health score" bar chart, all on a quiet light-grey ground.
- What to take: composition. Lead the brand overview with one huge sales figure, cents and settling share muted, then a KPI row. It is a strong answer to "the numbers are the main media".
- What it cannot give: motion, hover states, the 390 layout, or anything outside the frame.
- Fonts, by eye: a light neo-grotesk for the figures (guess: unknown licence)
- Anti-slop: the mockup is clean. The case study around it uses hand-holding-device shots, which we would not copy.

## Image reference 2. Worth AI review queue (https://www.behance.net/gallery/257859067/Worth-AI-Redesign-Fintech-SaaS-UX-UI-Case-Study)
- Found via: Behance, search "fintech website redesign case study live"
- Credit: multiple owners (agency names not shown when signed out)
- Live site: none for this design. The project is an unsolicited redesign of Worth's site and risk dashboard, so worthai.com shows Worth's own design, not this one. No other searches were run.
- Screen: references/screens/pin-worth-queue.png
- What it shows: one section. A "Verification queue" table with segmented filter counts (All 6, Needs review 1, Docs pending 2, Approved 2), status pills ("Docs pending", "Auto-approved", "Needs review"), an SLA countdown ("2h left") and a dark checklist card ("Verification: 5 of 5 passed").
- What to take: a section. Build the admin's creator applications queue from it, plus the status pill set (pending, settling, final, locked) and the onboarding checklist.
- What it cannot give: motion, hover states, the 390 layout, or the real product's behaviour.
- Fonts, by eye: a neutral grotesk (guess: unknown licence)
- Anti-slop: the case study's headline sets accent words in an italic serif. Do not take that. The queue itself is clean.
