# Deconstruction: Keel, Fintech SaaS Dashboard (https://www.behance.net/gallery/256937035/Keel-Fintech-SaaS-Dashboard-UX-UI-Case-Study)
Scope: only the overview screen's top block (label, big figure, KPI tile row, and the row and cards around them). Measured: 2026-12-02, by eye from an image reference. Every value below is "est." Credit: Maksym Trokoz (Behance). Composition only; type and colours are estimates and not for copying.

## How this was captured
- Behance showed no sign-in wall. I opened the project at 1440x900 without signing in, following, appreciating or messaging, and scrolled all 16 images. I did not download any image; I took viewport screenshots only.
- Clearest flat view: the landing-page mock (about 9,350px down the page, image 9 of 16). The overview sits flat inside a rounded black device outline under the hero, with no laptop tilt. The dashboard prints about 626px wide on a 1440 screen, so I re-opened the page at 2x pixel density to read it. The 2x crop is the source of every measurement below.
- The tilted laptop, tablet crop and phone mocks are the other places the same overview appears. I used them only to cross-check.
- Screenshots in C:\Users\varun\digital-heroes-automation\projects\essarnooristani\references\deconstruct\keel-overview\
  - dashboard-flat-2x.png (the measured crop, 1300x700, the overview only)
  - landing-flat-1440.png (context: the dashboard under the hero on the landing mock)
- Measurement basis: W = the dashboard's content width, from the logo's left edge to the dark card's right edge, which is about 1196 units in the 2x crop. Heights and gaps are in the same units, so ratios hold at any size. The device outline adds about 4% on each side and is not part of the UI.

## Layout
- Content width W. The block is a two-column grid: left column about 59% of W (the figure and KPI tiles, with the health-score card below), right column about 41% (two square cards, then the S&P card below). The gap between columns is under 0.5% of W.
- The right pair of cards (one light, one dark) shares the height of everything on the left above the chart card. The pair's top edge lines up with the top of the "Projected Cash" label, and its bottom edge lines up with the bottom of the KPI tiles (within about 2 units). This alignment is what keeps the block from looking like loose parts.
- Top row (y 62 to 97 in the crop, about 36 units high): logo at far left, the avatar stack plus "Add manager" ghost button floating between logo and tabs (starts about 26% of W from the left, so it is not left- or right-aligned to anything), then five tab pills and a bell and avatar at the far right.
- Vertical rhythm, in units. Frame edge to top row: about 30. Top row to label: about 35. Label to figure top: about 20. Figure baseline to KPI row: about 37. KPI row to chart card: about 4. So the air is generous above and between the figure and tiles (about 3% of W each) and tiny between the cards (about 0.3% of W). Big gaps around the hero, tiny gaps inside the card mosaic.
- The "+ Add scenario" dark button sits to the right of the figure, with its bottom edge on the figure's baseline (est. button 117x41, radius about 8, so a rounded rectangle, not a full pill). The button is about 6% of W from the figure's right edge to the button's left.

### The big figure
- "$422,525.82", one line. Ink width about 541 units, which is about 45% of W and about 77% of the left column. Cap height about 75 units. Estimated font size about 105 units, which is about 8.8% of W.
- Relative to the KPI tile height (88 units): cap height is about 0.85 of the tile height, font size about 1.2 times the tile height. The figure is nearly as tall as the whole KPI tile that sits under it.
- Relative to the KPI value ("34", font about 34 units): the figure is about 3.1 times larger. Relative to the label above it: about 4 times larger.
- Weight class est.: regular to medium (about 400 to 450), not light. Stem to cap-height ratio is about 0.14. It reads light only because it is so big and the ground is pale.
- Tracking est.: tight, about -2 to -3% of the em. Digits sit close, the comma is tight to the digit before it.
- Cents: ".82" is the same size and same baseline as the dollars. Only the colour changes, from near-black to mid-grey (about 45% lightness, roughly 40% of the way toward the ground). No size drop, no superscript, no weight change. The decimal point is grey with the cents.
- The label above: "Projected Cash", sentence case, regular weight, est. font about 26 units (about 0.25 of the figure), dark grey close to the text colour and not muted, no tracking. Left edge flush with the figure's "$" ink edge.

### KPI tile row
- 4 tiles, left-aligned to the figure and the logo (same left edge, about 51 units). Row width about 704 units, which is the left column.
- Tile est. 175 x 88 units, which is 2:1, with equal widths. Gap between tiles about 3 to 4 units, which is about 0.3% of W. They read as one segmented strip, not four separate cards. Corner radius about 14 to 16 units (about 17% of tile height). Inner padding about 20 units left, about 18 top.
- Value: est. font about 34 units, regular, tight. "34", "$186k", "12", "4.2x". Unit letters ("k", "x") stay at the same size and weight as the digits, with no mute.
- Label: est. font about 13 to 14 units, regular, mid-grey, sits under the value (about 3 units gap). Label is about 0.4 of the value size.
- Delta chip: est. 26 x 16 units, full pill, top-right of the tile (about 20 units from the right edge), its top aligned to the top of the value's digits. Content is a small arrow plus a one-digit number ("down 3", "up 5", "up 0.3"), est. font about 11 units. The chip is optional: tile 2 ($186k) has none.
  - Red-ish chip: pale pink ground (about #F8D2D4 est.), darker red text. Used for "days of runway down 3" and "overdue invoices up 5". The colour means good or bad, not direction: "up 5" overdue is red.
  - Green chip: bright mint ground (about #7DF59D est.), dark green text. Used for "cash ratio up 0.3".
- None of the four KPI tiles is dark or highlighted. All four are the same light card tone. The only dark surfaces anywhere near the block are (a) the "Add scenario" button, (b) the active "Overview" tab and (c) the square survey card at top right. These three echo each other and give the page its only contrast.

## Type (every family is a guess)
- All text looks like one neo-grotesk family in regular weight. Best guess for the family: Inter Display or Inter Tight (free, OFL) or Geist (free, OFL). Close commercial look-alikes: Suisse Int'l, Aeonik. The "$" has a straight bar, the "4" is closed, the "1" has a flag, the "2" is a plain curve. Confidence is low.
- The case study itself sets its marketing headlines in a tighter, sometimes mixed light-and-bold grotesk, but the dashboard UI is one weight.
- Sizes as ratio to W: figure 8.8%, label 2.2%, KPI value 2.8%, KPI label 1.1%, chip text 0.9%.
- Numbers look tabular enough to align, and the cents are not a separate style, just a colour.

## Color system (est., recorded as evidence only)
- Ground: very light cool grey (about #E9E9EB), roughly 30 to 35% of the dashboard screen. This is the quiet field behind the label, figure, button and gaps.
- Cards and tiles: lighter grey-white (about #F4F4F5, about 60% white over the ground), roughly 55 to 60% of the screen. The KPI tiles, the chart card and the S&P card all use this tone. The gap between tiles shows the ground colour.
- Dark: near-black navy (about #181C25), roughly 8% of the screen (one square card, one button, one tab). The project's own palette sheet prints #181C25 (Black), #6B6F78 (Secondary), #71FC8F (Primary green), #FFFFFF (White), which matches what the estimate shows.
- Text: near-black on grounds, mid-grey for labels and cents. The cents grey is close to the printed Secondary at reduced opacity.
- Accent: one bright mint green, about 1 to 2% of the screen (chart bars, the cash-ratio chip, the gauge arc, the "8.65%" badge). Red-pink exists only in the pale delta chips and never as a solid fill.
- Borders vs shadows: no visible borders on the tiles or cards, and no shadow on the tiles. Separation is tone only (card on ground) plus the 3 to 4 unit gap. The page never uses a hairline inside the dashboard. (Behance's own project frame has a hairline between sections, but that is not the dashboard.)

## Motion
Not measured (see below).

## Interactions
Not measured (see below).

## Section anatomy (top block only)
1. Top row: logo, avatar stack plus ghost "Add manager" button, tab pills (one dark active), bell and avatar. About 36 units tall, light pills on the ground.
2. Label "Projected Cash", then the single-line figure with muted cents and a dark rectangular "Add scenario" button at its baseline.
3. KPI strip: 4 light tiles with value, label, optional delta chip, directly under the figure.
4. Right column: two square cards (light survey card and dark survey card with a green gauge), aligned top to the label and bottom to the tiles.
5. Below (outside scope): health-score bar chart card (left) and S&P card (right).

## Signature techniques (rebuildable from scratch)
1. One very large number whose only styling is a colour step. Set the whole figure in one size and weight, then wrap the cents (and the decimal point) in a span coloured about 40% toward the ground. No second size, no superscript. Cap height about 0.85 of the KPI tile height and ink width about 45% of the dashboard width. It reads as the page's one headline, in the same family as the UI.
2. Number and button share a baseline. The one dark action button sits to the right of the figure with its bottom edge on the figure's baseline, not centered on it. It costs nothing and makes figure plus button read as one line.
3. Segmented KPI strip, not four cards. Four equal 2:1 tiles, about 3 to 4 units apart (about 0.3% of W), on the same pale tone as every other card, with no borders or shadows. The tiny gap shows the ground and reads as one instrument with four cells. Chips are optional per tile, so the row stays uneven in a good way.
4. Delta chips as a tiny pill, colour for good or bad, arrow for direction. Pale tinted ground with darker text of the same hue, top-right of the tile and top-aligned to the digits. Colour answers "is this good" and the arrow answers "which way". "Overdue up 5" is red, "runway down 3" is red.
5. Edge alignment across columns. The right column's two cards start at the label's cap line and end at the KPI row's bottom edge. The left block (label, figure, tiles) and the right pair read as one rectangle. With about 3% of W of air above the label and between the figure and tiles, and tiny gaps inside the mosaic, the block feels expensive even though every surface is flat grey.

## Nearby things that raise the price feeling
- Whitespace above the figure: about 3% of W above the label and again about 3% between the figure and tile strip. The figure is never crowded by the top row.
- The avatars-and-"Add manager" ghost button float in the top row off-grid (not aligned to the figure or the tabs). They give the top row life without competing with the figure. The avatars are small circular photos overlapping about 25%, ending in a dark "+5" circle. The button is a pale pill with a plus and a label, not primary.
- Dark repeats exactly three times in this block (button, active tab, survey card), so the dark never feels like a decoration.
- Hairlines, drop shadows and gradient fills do not appear on the tiles. The depth comes from tone steps alone.

## Not measured
- Motion of any kind: count-up on the figure, tile entrance, chart animation, transitions between tabs.
- Hover states, tab switching, the avatar stack or chip interactions, the tooltips on the bar chart.
- Any computed style. The family, size, weight, tracking and colours are all by eye from a rendered mock, not from CSS. Hex values are rough.
- The 390 layout. The project does show a phone mock (the same figure on a green-tinted card with three KPI tiles in a row in one white card, and a smaller "Runway 34 days" card). I looked at it only to note that it exists; I did not measure it, and it is a mock, not a live layout.
- The tilted laptop and tablet views were not used for measurement because the angle distorts ratios.
- Whether the real product uses tabular figures, a web font or a system fallback, and how long values (for example a seven-digit figure) wrap or scale.
- Dark mode, empty, loading and error states.
- Anything below the KPI row (health-score bar chart, S&P card) and the right column's survey cards beyond their alignment and colour.
