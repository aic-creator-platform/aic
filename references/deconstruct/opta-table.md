# Deconstruction: Opta Analyst Premier League table (https://theanalyst.com/competition/premier-league/table)
Scope: section donor, the league table module only (segmented toggle, Total/Home/Away tabs, header and sort, body rows, 390 layout). Measured: 2026-12-02, at 1440x900 and 390x844 (desktop Chromium resized, not touch emulation).

Use as a PATTERN donor only. The purple-black ground, magenta accents and condensed caps headings are recorded as evidence and are not for reuse.

Screenshots: C:\Users\varun\digital-heroes-automation\projects\essarnooristani\references\deconstruct\opta-table\
- 1440-actual-default.png, 1440-expected.png, 1440-predicted.png (one per toggle state)
- 1440-sorted-gd-desc.png, 1440-sorted-gd-asc.png (sorted states), 1440-away.png, 1440-row-hover.png
- 390-actual-default.png, 390-actual-scrolled-right.png, 390-sorted-gd-desc.png, 390-expected.png, 390-predicted.png
- The sticky bottom ad bar and ad overlay were hidden for these per-section shots. Scrollbar hidden; widths checked (1440 and 390).

## Layout
- Module sits in a plain white card, no inner padding, no border, no shadow. At 1440 the table is 1337px wide (x 44 to 1381). At 390 the scroller is 358px wide (16px page gutter).
- Toolbar above the table: flex, space-between, align centre, 44px tall, 16px below to the table. Left the segmented toggle, right the Total/Home/Away tabs. At 390 the toolbar stays on one row (gap 6px): toggle 249.5px wide, a pill select 63.5px wide.
- Table: `table-layout:auto`, `border-collapse:separate`, `min-width:100%`. Scroll wrapper is `overflow-x:auto; overflow-y:hidden`, `role=region`, `tabindex=0`, `aria-label`. No border radius on the table, no outer frame, no vertical dividers.
- One table per toggle view, all three pre-rendered in the DOM and shown by display toggle (see Motion). Columns differ per view:
  - Actual (13 cols): rank, team, PTS, PL, PPG, W, D, L, GF, GA, GD, Last six, Movement.
  - Expected (14 cols): rank (blank), team, then pairs: xPOS|POS, xPTS|PTS|+/-PTS, xGD|GD, xGF|GF, xGA|GA, PL. Expected figure and actual figure sit side by side.
  - Predicted (11 cols): rank (blank), team, pPOS|POS, pPTS|PTS, +PTS (points still to come), then four probability columns: TITLE, UCL, UEL, REL as two-decimal percentages.
- Header and body share the same column widths (auto layout). Stat columns are right aligned.

## Type (with the licence of each family)
Two faces carry the module. Both are self-hosted by the site (not Google-hosted); none were saved.
- IBM Plex Mono (loaded weights 400 and 700): every figure, header, rank, chip letter, move number. Licence: SIL Open Font License 1.1, free. Based on the family name and the IBM Plex project licence; I did not read the font file's embedded licence string.
- Big Shoulders Text (loaded 500, 700, 800; used here at 700): the toggle labels, Total/Home/Away tabs, team names and team codes. Licence: SIL Open Font License 1.1, free (Google Fonts family). Same caveat on verification.
- Lora is loaded on the page (400 and 500) but is not used anywhere in this module. Believed OFL, free.
- Note: header cells ask for weight 600, but only 400 and 700 are loaded, so headers render at 700.

Measured values:
- Toggle label: Big Shoulders Text 18px / 18px line, 700, uppercase, tracking normal, padding 0 16px. Active white, inactive #222222.
- Total/Home/Away tab: Big Shoulders Text 18px, 700, uppercase, tracking 0.6px, color ink #1D0A30, padding 0 0 2px, line-height normal (box about 40 x 27.6px).
- Header cell: IBM Plex Mono 12px / 16px, 700 rendered, uppercase, tracking normal, white on ink. The abbreviation carries a dotted underline (`abbr[title]`, pointer cursor); the full name sits in the title and a screen-reader span.
- Body figures: IBM Plex Mono 12px / 12px, 400, `font-variant-numeric: tabular-nums`, no `font-feature-settings`. The PTS column is 700. Colour pure black.
- Rank: IBM Plex Mono 12px, 400, tabular, centred, ink #1D0A30.
- Team name: Big Shoulders Text 16px / 16px, 700, sentence case (not uppercase), black. At 390 the three-letter code replaces the name at the same 16px / 700.

## Color system (evidence only, not for reuse)
- Table header ground: deep purple-black #1D0A30 with white text. The same ink is the toggle pill, active tab text, rank text and the top-four zone bar.
- Toggle track #F2F2F2 (light grey, fully rounded). Inactive toggle label #222222.
- Tab underline #FE7AAE (soft magenta pink), 4px.
- Active sort glyph #FD4890 (hot magenta); inactive glyph white at 50% opacity.
- Zebra: odd rows #FFFFFF, even rows #F5F5F5, positional. No hairlines at all.
- Zone bar on the rank cell: Champions League positions in ink #1D0A30, Europa League #7C3AED (violet), relegation #DC2626 (red), mid-table none.
- Form chips: W #20D77F with ink letter, D #BFBFBF with ink letter, L #C4262F with white letter.
- Movement: up #0B7A45, down #C4262F, no change a pale grey #BFBFBF dash.
- In the Expected and Predicted views the "actual" figures (POS, PTS, GD, GF, GA) are dimmed to #6B6B6B and the modelled figures stay black. This is the only use of grey text in the table.
- Colour carries meaning only in chips, move arrows and zone bars. The rest is black, white and one dark header.

## Motion
- Toggle pill: not a background on the buttons. The wrapper's `::before` is a 97.3x38px ink pill, moved with `transform: translateX(...)` and `transition: transform 0.2s cubic-bezier(0.38, 0.41, 0.27, 1)`. Sampled positions: 0, 97.3, 194.6px. Label colours transition `color 0.2s` with the same curve. Measured slide: the pill starts moving about 30ms after the table swap and lands about 190 to 220ms later.
- Table swap on toggle: no fade, no row motion, no height animation. The three tables are pre-rendered and the active one is shown by display toggle (opacity stays 1 throughout and no row carries a transform). In my samples the swap happened about 250 to 270ms after the click, then the pill slid. That lag was consistent across 4 clicks; it may come from the page's scripts and ad scripts on a busy main thread, so treat it as an upper bound, not a design value. The URL updates to `?view=expected` or `?view=predicted` (`?venue=away` for Away).
- Row reorder on sort (FLIP): on click the DOM reorders at once (first frame about 30ms), 12 rows carry an inverted `translateY` (example 75px) and `transition: transform 0.3s cubic-bezier(0.38, 0.41, 0.27, 1)` carries them to their new place. All movement is finished by about 350ms. Rows that do not change place do not move.
- Row background is a CSS custom property `--ta-table-row-bg` with `transition: 0.2s` on the same curve, so zebra can tween when rows move.
- One easing everywhere: `cubic-bezier(0.38, 0.41, 0.27, 1)` (fast start, long soft landing). Durations 0.2s for colour and pill, 0.3s for row travel.
- Team link: `opacity 0.2s` on the same curve. No hover change was found on rows, sort buttons, toggle labels or tabs (computed colours identical before and after a real mouse hover).
- Library: WordPress Interactivity API (`data-wp-*` attributes), not GSAP or similar. Reduced-motion handling not tested.
- An `is-swapping` class hook exists in the markup, suggesting the swap is staged in script; I did not observe what it does visually.

## Interactions
- Segmented toggle: three `<button aria-pressed>` in a CSS grid of 3 equal columns (every cell 97.3px, the width of the longest label plus padding). Wrapper 297.9x44, padding 3px, radius 999px, track #F2F2F2. Each button 97.3x38, radius 999px, no border, transparent. The active button has `.is-active`; the pill is not on the button. The active button shows `cursor: grab`, the others `pointer` (a drag-to-switch gesture was not tested).
- Explanatory text near the toggle: none. No caption, tooltip or footnote about what Expected or Predicted mean appears near the toggle or in the page text. The only explanations are the abbreviation `title` attributes in the header (for example "Points above or below expected", "Points still expected").
- Default sort per view: Actual sorts PTS descending, Expected sorts xPOS ascending, Predicted sorts pPOS ascending. The active column is marked by the glyph colour and `aria-sort` on the `th`.
- Sort click cycle (tested on GD): from default, click one goes descending (the default direction for numbers), click two goes ascending, click three clears the sort and returns to the default order. On the column that is the default sort (PTS), the first click goes ascending. Only one column is sorted at a time. The Team and Last six columns have no sort.
- After a sort the rank numbers do not renumber: ranks stay with their team (a sorted-by-GD table reads 3, 6, 1, 2, 4...). Zone bars travel with the team. Zebra stays positional.
- Total/Home/Away: three buttons, `aria-pressed`, in a flex row with 24px gap. Switch is instant (data swap, rows differ). At 390 it becomes a native `<select>` (opacity 0, absolutely positioned) laid over a drawn pill (see 390 below).

## Section anatomy
- Toolbar (44px): left segmented toggle, right Total/Home/Away tabs. The tabs show only on the Actual view; on Expected and Predicted (1440 shots) the right side is empty.
- Table head (32px, ink ground): rank "#", TEAM, sortable stat columns, LAST SIX with an arrow glyph, MOV.
- Body rows (36px each, 20 rows, 720px total): rank cell with zone bar, team cell with 16px crest and name, stat cells, form chips, movement.
- Header cell detail: abbreviation then 16px sort glyph, gap 8px, button is `inline-flex`, padding 0, white text. Header padding 8px 10px 8px 18px (rank: 8px 10px).
- Sort glyph: 16x16, a CSS mask from an inline SVG (24 viewBox, 2px round stroke): an arrow plus a small two-block digit mark, descending points down, ascending is the mirror image. Colour is one `background-color`. States: unsorted white at 50% opacity (shows the descending glyph), sorted descending #FD4890 at 100% with the down glyph, sorted ascending the same colour with the up glyph. On the sorted column the glyph swaps by `display`, not by rotation.
- Body cell detail: padding 6px 10px 6px 18px for stats, 6px 10px for rank and team. Rank cell 34.4px wide, centred, sticky left 0. Team cell sticky left 34px.
- Crest: 16x16, `object-fit: contain`, no radius, 8px gap to the name, whole team cell is one link (`display:flex; align-items:center`).
- Form chips: six 20x20px squares, radius 6px, gap 2px, letter IBM Plex Mono 12px 400 centred, colour by `data-result` W, D or L. Newest first (header says "Last six, newest first").
- Movement cell: a ▲ or ▼ character drawn in `::before` at 8px font size with 4px right margin, then the number at 12px, both in the same colour (green up, red down). No change shows a pale dash. Screen-reader text reads "Up 2".
- Zone marker: `::before` on the rank cell, 3px wide, 28.8px tall (3.6px inset top and bottom in a 36px row), at left 0, absolute. A top-four row gets ink, fifth gets violet, bottom three red.
- Hairlines: none. Zebra only.
- Row hover: none found.

### At 390
- Layout: toolbar one row. Toggle 249.5x44, label padding 0 11.57px, 16px label (down from 18). The Total/Home/Away tabs are replaced by a pill: 63x44, `border 0.8px #BFBFBF`, radius 999px, white ground, padding 0 12px, Big Shoulders 14px 700 uppercase, ink text, a 5px CSS caret in `::after`, with a transparent native select over it (options Total, Home, Away).
- Sideways scroll: the table is wider than the scroller (721px Actual, 738px Expected, 626px Predicted, in a 358px scroller). Scrolling is on the wrapper (`overflow-x:auto`), `overscroll-behavior-x: contain`, no scroll-snap, scrollbar hidden by me for capture. The page itself never scrolls sideways (document width 390).
- Fixed on the left: the rank column (34.4px) and the team column (68px) are both `position:sticky` (left 0 and left 34px), together 102px, exposed as the CSS variable `--ta-table-pinned-width: 102px` on the scroller. They keep the row's zebra ground so scrolling content slides under them. Header cells for rank and team are sticky too.
- Pinned edge: once scrolled, the wrapper gets `is-scrolled` (and `has-scroll-right`, `is-scrollable`). The team cell then gets a 2px inset line on its right edge: `box-shadow: inset -2px 0 0 rgba(0,0,0,0.08)` in the body and `rgba(255,255,255,0.16)` in the header. Before scrolling the shadow is `none`. It is a hairline, not a blurred shadow.
- Short names: the team cell shows the three-letter code (ARS, MCI, BHA, MUN, NEW, ...) at 390; the full name is hidden (`display:none`) and the code is shown. The crest stays 16px.
- Cell padding tightens: stat cells 6px all round (from 6px 10px 6px 18px), head cells 8px 6px. Row height stays 36px, chips stay 20px.
- Header behaviour: not sticky vertically (`thead` position static). The header scrolls away with the page. No scroll hint or fade other than the cut-off column at the right edge.
- Tested at 390 in desktop Chromium, so touch behaviour (momentum, tap targets) is not tested.

## Signature techniques (3 to 5, rebuildable from scratch)

1. Sliding-pill segmented toggle with the pill on the wrapper, not the button.
   Build: a `display:grid; grid-auto-columns:1fr; grid-auto-flow:column` wrapper, `padding:3px`, `border-radius:999px`, track in a light neutral. Buttons are transparent, `border-radius:999px`, `padding:0 16px`, label 18px condensed caps. The pill is `wrapper::before`, `width` equal to one cell, `height` button height, `transform: translateX(calc(var(--i) * 100%))`, `transition: transform .2s cubic-bezier(.38,.41,.27,1)`. Set `--i` from script (0, 1, 2). Labels only change colour, over the same .2s. Equal cell widths come from the grid, which is why the pill can be a fixed fraction. Result: 3 labels with no per-button background to fight, and the pill never jumps.

2. Pre-rendered views with instant swap and one column set per view.
   Build: render one `<table>` per view (Final, Settling, Projected for the creator-attribution case), hide inactive ones with `hidden`/`display:none`, and flip on click with no fade and no height tween. Keep each view's own default sort and its own column set. The URL carries `?view=`. The cost is no animation on content, and the gain is no layout shift and no flicker. The motion budget goes to the pill (0.2s) and to the row reorder (below).

3. Paired modelled-versus-actual columns with the actual dimmed.
   Build: in the modelled views, place each modelled figure next to its actual twin (xPTS | PTS | +/-PTS). Modelled figures black, actual figures `#6B6B6B`, difference column signed with `+` and `-` and black. This turns the toggle into a reading aid: the eye compares adjacent mono columns rather than flipping tabs. For Final / Settling / Projected, the same pairing idea works as "reported | still moving | projected final" with the settled figure in strong ink and the provisional one in a dimmer ink. Predicted view adds a probability block (percent columns, two decimals, tabular) after the points columns.

4. Mono tabular figures and a tiny glyph sort control with a three-state cycle.
   Build: all numbers 12px mono, `font-variant-numeric: tabular-nums`, right aligned with 18px left padding so columns breathe, 6px vertical padding in a 36px row, header 32px. The sort control is a 16px stroke icon painted as a CSS mask so colour is one `background-color`: white at 50% when idle, accent at 100% when active. Cycle: first click desc, second asc, third restores default order. Put `aria-sort` on the `th`. Column abbreviations carry a dotted underline and a `title` with the full name.

5. FLIP row reorder on sort with a stable rank, plus rank-cell zone bars.
   Build: on sort, record each row's top, reorder the DOM, set an inverted `transform: translateY(old - new)`, force a reflow, then set `transform:none` with `transition: transform .3s cubic-bezier(.38,.41,.27,1)`. Rank text stays with the row (it is a value, not an index) so the user sees how far the sorted order is from the true order. Zone markers are a 3px by 28.8px bar on the rank cell (`::before`, absolute, inset 3.6px top and bottom) in a semantic colour, which travels with the row. Zebra stays on the position, tweening through a CSS variable.

Also worth lifting at 390 (supporting, not a signature): pin rank and team with `position:sticky` at left 0 and left 34px, swap names for 3-letter codes, expose pinned width as a CSS variable, and draw a 2px inset hairline on the pinned edge only after the first scroll.

## Not measured
- Cookie banner: none appeared at either size during this session, so I dismissed nothing. I did not look for a consent banner behind the page's ads.
- Row hover, sort button hover, toggle hover and tab hover: computed colours were identical before and after a real mouse hover. I did not test focus-visible styles or keyboard use of the toggle.
- Whether the active toggle button's `cursor: grab` implies a working drag gesture: not tested.
- Total/Home/Away tabs are absent on the Expected and Predicted views at 1440 (consistent with a `hidden` binding tied to the Actual tab in the markup). At 390 the Expected and Predicted shots show no select either; I did not check further.
- Home and Away tab transition: I confirmed the data swaps and the URL gains `?venue=away`; I did not sample frames for motion.
- The swap lag (about 250ms before the table changes on toggle) may be caused by page scripts and ads, so it is not a reliable design value.
- Toggle pill motion at 390 and under real touch; scroll momentum; touch targets.
- Reduced-motion behaviour, and whether the FLIP and the pill respect it.
- Tooltip contents for header abbreviations beyond the `title` strings read from markup.
- Crests (third-party badge images) were not measured beyond size and fit, and none were saved.
- Dark mode, print styles, ad insertion between rows (none seen), and the other tables further down the page.
- Fonts: licences are believed OFL from the family names and where the projects publish them; I did not open the font files or read their embedded licence fields (and saved none). Lora is on the page but unused in this module.
- Data shown is the site's live 2026/27 data on the measurement day; I recorded structure, not values.
