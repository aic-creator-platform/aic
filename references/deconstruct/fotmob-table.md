# Deconstruction: FotMob league table (https://www.fotmob.com/leagues/47/table/premier-league)
Scope: section donor, the league table module only (filter chips, header, rows, zone bar, form pills, legend, 390 layout). Measured: 2026-12-02, at 1440x900 and 390x844 (desktop Chromium, so hover and mouse scripts still run at 390 and touch was not emulated).
Used for project essarnooristani (top-creators leaderboard). Type and colours below are evidence only, not for reuse.

Screenshots: C:\Users\varun\digital-heroes-automation\projects\essarnooristani\references\deconstruct\fotmob-table\
- 1440: table-1440-top-chips.png (chips, header, rows 1-19), table-1440-viewport.png (all 20 rows, legend; sticky site nav overlaps the card top), page-1440-top.png (module in page context)
- Chips, one capture per filter: chip-all-1440.png, chip-home-1440.png, chip-away-1440.png, chip-last5-1440.png, chip-xg-1440.png, chip-fixture-difficulty-1440.png; hover state chip-hover-home-1440.png
- Row hover pair: table-row-hover-off.png and table-row-hover-on.png (row 3, cropped)
- 390: table-390-top.png, table-390-bottom-legend.png, chip-dropdown-open-390.png, table-390-last5.png, table-390-xg.png
- probe-1440.png and probe-390.png are first-load probes, duplicates of the above; ignore.

## Layout
- Page ground rgb(250,250,250). The table lives in one white card: 1280px wide at 1440 (80px page gutters), radius 16px, 0.8px border rgb(240,240,240), no shadow. Inside, top to bottom: toolbar 64px, header row 48px, 20 rows x 36px, legend.
- Toolbar (chips): 64px tall, padding 0 32px 0 24px, 0.8px hairline underneath rgb(245,245,245). Chips sit 16px from the toolbar top, 32px tall, 10px gap, left edge 24px from the card.
- Table is one CSS grid; header and each row are subgrids, so every column lines up across rows without fixed table markup. Row padding: 0 24px 0 0 at 1440, 0 8px 0 0 at 390.
- Column widths at 1440, left to right (12px gap between all): rank 44 (includes 24px left padding, so the number sits in a 20px slot centred), team flexible (about 682), PL 27, W 27, D 27, L 27, goals "+/-" 52, GD 27, PTS 27, Form 168, Next 26.5. Number columns are narrow fixed boxes with centred text.
- Row: 36px high, border radius 8px, no row borders or hairlines between rows (whitespace and the hover fill do the separating). Header row: 48px high, same 8px radius.
- Legend: UL under the last row, padding 16px 24px 0, items in a row with 16px gap, each item 26px high.

## Type (with the licence of each family)
- Single family: GT Walsheim (loaded as "walsheim", fallback sans-serif). Commercial. Evidence only.
- Chips: 14px / weight 500 / line-height 14px, normal tracking, no uppercase. Colour rgb(34,34,34) unselected, white selected.
- Column header: 13px / 500, colour rgb(113,113,113), no uppercase, no tracking. Labels are short (#, PL, W, D, L, +/-, GD, PTS, Form, Next). Centred over the numbers; the Form header is left-aligned.
- Rank: 14px / 500, black. Team name: 14px / 400 at 1440, 13px at 390, rgb(34,34,34), line-height 16px, single line with ellipsis. Points column: 500, every other number 400.
- Numbers: font-variant-numeric is normal (no tabular-nums set). Alignment comes from the fixed 27px centred boxes, not tabular figures. The font's own numerals are slightly uneven (the "4" drops below the baseline); it reads fine because every figure is centred in a fixed box.
- Form pill letter: 11px / 500 white (12px once the table container is 550px wide or more). Legend: 12px / 400, rgb(113,113,113).

## Color system
- Mostly neutral: white card on near-white ground, near-black text rgb(34,34,34), grey labels rgb(113,113,113). All saturated colour is reserved for data meaning, which is why the table feels calm.
- Selected chip fill rgb(34,34,34); unselected chip white with 0.8px rgb(232,232,232) border; unselected hover fill rgb(240,240,240).
- Zone bar and legend dot colours, by rank: ranks 1 to 4 green rgb(42,213,114); rank 5 blue rgb(0,70,167); ranks 18 to 20 red rgb(255,70,70); ranks 6 to 17 none.
- Form pills: win rgb(0,152,95), draw rgb(141,148,153), loss rgb(221,54,54), white letters on all.
- Row hover fill rgb(245,245,245).

## Motion
- Chip fill: transition on background-color only, 0.5s cubic-bezier(0.05, 0, 0, 1) (a hard expo-out: sampled at 60fps the fill reaches about 80% of the way in 150ms and settles by about 500ms). Text colour flips with the state; no transform, no sliding indicator.
- Switching a chip: the table content swaps in one React commit (about 216 DOM mutations in a single frame, row nodes rebuilt, no opacity or transform on rows at any sample). So it is instant: no fade, no row slide, no height animation. The URL gets ?filter=home | away | form | xg | fixture_difficulty (all = ?filter=all). Rows re-rank in place, so the zone bar stays at the same screen positions while the clubs under it change.
- Row hover: no transition (duration 0s). The fill and the name underline appear on the same frame.
- Form pill hover: opacity to 0.65, no transition (0s).
- Libraries and reduced-motion handling: not checked (the only animation found is the CSS chip fade above).

## Interactions
- Filter chips: All, Home, Away, Last 5 matches, xG, Fixture difficulty; one selected at a time, mouse click, URL-backed. Each view changes the columns, not just the order: All/Home/Away show PL W D L +/- GD PTS Form Next; Last 5 matches shows the same columns recomputed over five games; xG swaps to PL, xG, xGA, xPTS plus a rank-change arrow column and tiny delta superscripts, and adds a right-aligned "What is the xG table?" help link in the toolbar.
- Table header: not interactive. Cursor stays default, no buttons, no sort. The order is fixed by the filter.
- Row hover: whole row gets a rounded grey fill; only the team name (the link) underlines (1px, same colour as the text). Rank, zone bar, pills and Next crest do not change.
- Next-opponent crest and pills are links; pill hover dims.
- 390: filter chips are replaced by one dropdown button (see Section anatomy).

## Section anatomy
- Toolbar: chips row, 32px chips, left-aligned, xG view adds a right-end help link. At 390 the row collapses to one pill-shaped button "All" with a 20px chevron, 100x32 (13px / 500, white fill, 0.8px border, radius 22, padding 0 20px). It opens a white menu: radius 20px, soft shadow 0 10px 40px rgba(0,0,0,0.2), items 42px high at 16px / 400, the open trigger takes the hover grey rgb(240,240,240).
- Header row: 48px, grey 13px labels, 12px column gap.
- Row (1440): [zone bar] rank | crest 18x18 | team name (with the long left padding for the bar) ... PL W D L +/- GD PTS | Form (5 pills, 168px) | Next crest 20x20. Crests are square images at 0 radius (club badges keep their own shapes), 16px gap between crest and name.
- Zone bar: a ::before on the row. 2px wide, 28px tall (4px inset top and bottom in the 36px row), 1px radius, flush to the left edge of the row (the card's inner edge), colour by rank as above. The rank number sits roughly 24px to the right of it, so the bar reads as a margin rule, not a cell border. Rows with no zone have no pseudo-element.
- Form pills: five 24x24 squares, radius 5px, 12px gap at 1440, solid fill, one white letter (W, D, L). The rightmost pill (latest result) carries a small underline: an ::after 16px wide, 2px border-bottom in the pill's own colour, radius 2px, 4px below the pill, centred under it. No icons, only letters.
- "Next" slot: right-end column, the next opponent's crest at 20x20, no fill, no label. Header label "Next".
- Legend: three items, each a 6x6 dot (radius 2px) in the zone colour, 11px gap, then a 12px grey label (Champions League, Europa League, Relegation to Championship). Layout only: one row, 16px gap, small and quiet under the last row.
- 390 table (card 358px wide, 16px gutters, radius 16px): columns that survive on the default view are rank (28px, 8px left padding), team name, PL (27), GD (27), PTS (27), 8px gap, 8px right padding. Hidden: W, D, L, +/-, Form, Next. Row height stays 36px, header 48px, type steps down to 13px for numbers and names. Names switch to short forms (Man City, Brighton, Bournemouth, Leeds, Hull, Man United) because the name box carries a container query at 192px: below it the short name shows, above it the full name. Crest stays 18px. Zone bar unchanged (2x28, same colours). Legend wraps to two lines (16px padding, 16px gap) and gets a 6px dot.
- 390 form behaviour: Form is not squeezed in beside the stats. Choosing "Last 5 matches" in the dropdown replaces the stat columns with the Form column alone: 144px wide, five 24px pills with a 6px gap (5x24 + 4x6), 11px letters, the latest-result underline kept. Rank and name keep their positions. xG at 390 shows rank, a rank-change cell, name, PL, and a combined xPTS cell (62px).

## Signature techniques (3 to 5, rebuildable from scratch)
1. Zone bar as a 2x28 pseudo-element keyed to rank, not to a team. Each row is `position:relative`; rows whose position is in a zone get `::before {content:""; position:absolute; left:0; top:4px; bottom:4px; width:2px; border-radius:1px; background:<zone colour>}` (row height 36px). The row has no left border and the rank number is padded about 24px in, so the bar floats in the margin. Because it is tied to the ordinal, re-sorting for a filter never moves the bar; the clubs just move under it. The legend repeats the colour as a 6x6 radius-2 dot. For the creator board this is the tier marker.
2. Form pills: a 24px square, radius 5px, saturated solid with one white 11/12px 500 letter, 12px gap (6px at 390), and a 16x2px underline tick (`::after`, absolute, bottom -4px, centred, border-bottom 2px in the pill colour) on the latest result only. The tick is the only emphasis, so five pills still scan as a rhythm. Hover just drops opacity to 0.65, instantly. Six pills for six weeks need 6x24 + 5x12 = 204px at desktop or 6x24 + 5x6 = 174px at 390 (my arithmetic, not measured).
3. Pill chips with an expo-out colour fade and an instant content swap. 32px high, padding 0 20px, radius 22px, 14px/500; selected is solid ink with white text and no border, unselected is white with a 0.8px light-grey border and goes light grey on hover. The only transition is `background-color 0.5s cubic-bezier(0.05,0,0,1)`. The table underneath changes in one commit with no animation, and the filter lives in the URL (?filter=...). The quick colour feedback plus an instant data swap is what makes it feel fast.
4. Subgrid table with a column diet by width. Header and rows are `display:grid; grid-template-columns: subgrid`, one parent grid defines the columns, and cells are hidden with `display:none` per breakpoint, so alignment never breaks. At 390 the default view keeps rank, name and three numbers (PL, GD, PTS); the other columns are not squeezed, they move into other views, and the filter chips become one dropdown. Names carry a container query so the short club name appears below a 192px name box; the 390 cut is therefore decided by the cell, not the viewport.
5. Quiet row hover: no row dividers at all, the row is a 36px box with an 8px radius that fills rgb(245,245,245) on hover (instantly), and only the name link underlines. Everything else, bar and pills included, stays put. It gives a hairline-free table a readable row without adding lines.

## Not measured
- Dark mode, keyboard focus styles (chip outline is none at 2.4px width; a focus ring was not seen), reduced-motion handling, touch behaviour, and any JS or CSS library names.
- Widths between 390 and 1440 (where Form, W/D/L and +/- drop out, and where the 550px container query flips pill text from 11px to 12px). The 6px form-pill gap at 390 is worked out from the 144px column width, not read from a rule.
- Fixture difficulty view at 390 and Home/Away views at 390 (only All, Last 5 matches and xG were captured at 390). The fixture-difficulty view at 1440 is captured but its colour scale was not measured.
- Next-crest hover (no computed change found), live-match or in-progress states in the table, tooltips on number cells (they are buttons with 24px hit areas, hover not inspected), loading states.
- The sticky site nav overlaps the card top in table-1440-viewport.png, so that capture is cropped by the nav; table-1440-top-chips.png shows the toolbar clear of it.
- No consent banner and no app-install sheet appeared in either viewport, so nothing was dismissed; the 390 header shows a small "Use app" pill and a newsletter ad strip that were left alone. The feed is live data for the 2026/27 season, so rows and figures in screenshots will differ from a later visit.
- Never saved: no site code, images, text files or font files. Playwright's own snapshot and console logs sit in the working folder's .playwright-mcp directory.
