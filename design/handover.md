# Handover: AIC Creator Platform, art direction phase B (checkpoint 2b)

Art Director, 2026-12-02. For Varun, or the Chief Officer standing in for him. Built from design/choices.md (Chief Officer for Varun): Concept 1 "Money that settles", Host Grotesk, Pine, creator bottom tab bar, compact Home.

## What is in the folder
- design/design-spec.md: the spec, with 2b compositions and 2c image rules for every section in the brief, and 15 resolved conflicts.
- design/tokens.css: every token, pasted into the first :root block of prototype/assets/global.css (kept in sync).
- prototype/index.html: public Home, navigation and hero (header, 390 menu sheet, hero, product panel, counter strip that docks).
- prototype/brand-overview.html: brand overview, built for 1440, works at 390 (Mercury drawer).
- prototype/creator-overview.html: creator overview, built for 390 (bottom tab bar, Copy a link sheet), works at 1440.
- prototype/assets/global.css and global.js (one each, plain ES5, no libraries); assets/fonts/ (Host Grotesk latin and latin-ext woff2, OFL.txt, licence read); assets/images/ (stand-in Unsplash photos, sources.md).
- Preview: `python -m http.server 8791` from prototype/. The server I started stops on its own after two hours.

## Critic scores (anchored to Varun's 9.6, as the critic-runs-soft rule asks)
| Round | Design | Originality | Craft | Function | Total | Verdict |
|---|---|---|---|---|---|---|
| 1 | 7.0 | 7.5 | 7.0 | 8.0 | 7.3 | FAIL |
| 2 | 6.5 | 6.5 | 7.5 | 8.5 | 6.9 | FAIL |
- No design tells and no copy tells in either round.
- Round 2 scored harder on purpose. The critic confirmed almost every round 1 fix, and said the gap to 9.6 is in design and originality (70% of the weight), not in craft.
- Neither score is close to Varun's pass mark. Read them as about 4 to 5.5 on his scale.
- After round 2, I fixed what it found (list below) and checked the fixes myself in screenshots at 1440 and 390. No critic has judged those fixes, because the skill stops at two rounds.

## What I fixed
After round 1:
- Hero panel: there were four windows with no focal point. Now there are three, and the brand overview leads. The purchase (settling, day 3 of 14) and the Locked statement are both inside the first screen. The black bezel became a pale device, and no panel text is under 11px.
- The settling style only goes on amounts that really are still settling. Clicks never get it. Settling parts of placement and creator totals are their own dotted second lines.
- Projected has its own state: rounded "about" figures, and a dashed line over the reported dotted line.
- Buttons breathe on hover without pushing their neighbours. Header links draw an underline. The 390 menu settles in and has a product glimpse.
- Touch and keyboard:
  - The window bar is one tab stop with arrow keys, and its hit areas are 44px tall.
  - The toggle is 44px on phones.
  - The drawer traps focus and locks scroll. The sheet locks scroll.
  - Copy keeps a fixed width and swaps to a check, and the status line has a reserved slot.
  - The chart header no longer moves on hover.
- Placement bars are thin proportional bars. Creator purchases add up across placements. Creator names are links. The form legend hides at 390. The toast centres on the content column.

After round 2 (not judged by a critic):
- The hero windows now sit at three depths. The creator card and the phone each overlap the browser by 32px, the browser crops hard at the panel edge, and the group is centred.
- The public crop's chart shows clicks, so a public page never shows a settling line that dives.
- The brand figure is 64px, down from 80px (bold is not oversized). The chart header no longer repeats the total at rest.
- The window bar uses one recipe: future days are pale fills, not hollow squares.
- Projected no longer shifts the layout, and the hover pill wording is the same in every view.
- The chart readout is announced through a live region. Screen-reader text says "1 place up" for a single place.
- The creator overview's columns end on one line at 1440. The phone wordmark sits on the 16px gutter. Placement labels stay on one line at 390.

## What is left (the critic's biggest costs, still open)
1. **Originality ceiling, about 1 point.** The surface still reads as Mercury's shell and Ramp's hero in Pine. The client's own idea, the 14-day settling grammar, is there, but it never organises a composition.
   - Strongest next move, from critic round 2: make one panel-wide 14-segment bar the spine of the Home panel, with the copied link at day 0, the purchase at day 3 and Locked at the end. Then the hero tells one sale's life instead of showing three screens.
   - On the brand overview, the window bar could lead more (above the figure, or as the chart's own x-axis band).
2. **Home panel.** Once you scroll, there is an empty dot-field quadrant under the creator card. The hero copy block is a standard left-aligned SaaS block, as on Ramp.
3. **Generic green fintech risk.** Cream only appears on Home, and the deep pine band before the footer (the Chief's warmth note) is not built yet.
4. **Final dotted line.** In the brand chart's Final and Settling views, the dotted line still dives toward today. That is honest, because the days are still reporting, but a brand can misread it as falling sales. A faint projected band in Final view is the critic's suggestion.
5. **Small items:**
   - The selected toggle segment, chips, Locked pill and primary buttons all share the deep fill.
   - Brick means both "refund" and "down" (form pills, deltas).
   - The Home hero has no 14-day sentence. It lands in the 14-day line section at 2c.
6. **Out of scope at 2b:** every section below the counter strip, the footer, and the inert header controls (search, bell, account, date range).

## Watch items from choices.md
- Met:
  - The 14-segment window bar under the brand figure.
  - One settling treatment: dotted, everywhere.
  - Settling ink #5A6660 is 6.0:1 on white, used only on amounts that really are settling.
  - "Ready to lock after Dec 14", with no invented lock rule.
  - The 14-day sentence on both money screens.
  - Tabular figures, including the raised cents.
  - 360 and 600 in one headline, with no colour change and no full stop.
  - Middle ellipsis, and 108 x 44 copy targets at 390.
  - The accent appears only on the live dots.
  - The Final pill is a 22px tint and never reads as a button.
  - Brick and crimson are separate tokens.
  - The tab bar rules.
  - Form pills legible.
  - Final as the default view.
  - The 1440 right edge is not cropped, checked with and without a scrollbar.
  - The OFL licence file is next to the fonts.
- Partly met: the 14-day sentence is not in the Home hero windows (it comes in the 14-day line section). No failure state appears on these screens, so brick against crimson was only checked by token.

## Swap list (stand-ins for the client to confirm or replace)
- The AIC wordmark (typeset, no symbol). Brand names: Lumen Skin, Northfield Naturals.
- Creator names and handles: Imani Brooks, Sadie Quinn, Marcus Webb, Ana Ferreira, Theo Lindqvist, Priya Raman, Jade Okafor, Lena Morales.
- Campaign names: Winter glow, Holiday sets, Retinol launch, Spring reset.
- Every figure, rate, delta and follower count, and the tracking link strings.
- The public counter strip totals (214 creators onboarded, 182,406 clicks, $1,204,880 attributed, 196 statements locked). They read as AIC's public claims.
- "Ready to lock after Dec 14": the client has not said how locking works.
- The working Home headline and subline (the copywriter replaces them).
- The stock photos (Unsplash Licence, prototype/assets/images/sources.md). The 4:5 creator photo shows a partial camera-rig brand name, so swap it if a cleaner crop is needed.

## What I could not check, or guessed
- The 14-day sentence: I re-read ten PRD pages and could not find it. The wording comes from the brief's quote of the agreed offer, without its closing clause.
- Lens and its Looms were not opened, as ruled. "Comparable user experience" is still unseen.
- 390 was desktop Chromium, not a phone. Safe areas, touch and iOS behaviour are untested. Screen-reader output was not tested.
- Only 1440 and 390 were checked, not the widths between them (the tablet cascade is styled but was not reviewed).
- WebP width derivatives and the head metadata (canonical, OG image) are left for the Developer, because no domain is known yet.
- A search of mine for font files listed file names inside two other project folders (natalies-place, health-supplement). I did not open or use any of them. The fonts were fetched fresh from Fontsource and Google Fonts.
- The critic left two stray files I did not delete: digital-heroes-automation/r2-home-hero-1440-studio.png (repo root) and .playwright-mcp/lumen-skin-overview-nov-3-to-dec-2-3.csv.

## Decisions for Varun (at most 5)
1. **Hero direction for 2c.** Keep the three-window product scene, or rebuild the panel around one 14-day bar as the spine of the story (the critic's strongest originality idea)?
2. **Default view.** Final is the brand overview's default. Keep it, or switch to Settling?
3. **Form pills.** They mean "sales up, level or down on the week before", because there are no creator targets. Confirm, or give targets.
4. **The 14-day sentence.** Confirm the wording against the offer, and that dropping "and the dashboards will show this clearly" is right.
5. **Counter strip.** Keep the public counter strip as stand-ins for the client to confirm, or drop it until real totals exist?
