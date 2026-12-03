# Deconstruction: Worth AI Redesign, verification queue, status pills, checklist card (https://www.behance.net/gallery/257859067/Worth-AI-Redesign-Fintech-SaaS-UX-UI-Case-Study)
Scope: three parts only: (1) verification queue (segmented filter + table), (2) status pills, (3) dark checklist card. Measured: 2026-12-02, by eye from the project's images at 1440 viewport. Image reference, not a live site: every value is "est." unless marked "stated".

How I looked: Behance showed no sign-in wall for viewing. I scrolled the whole gallery (21 image modules, each 1150 css px wide, source 1400 px). I did not sign in, follow, appreciate or message, did not download any image, and did not visit worthai.com. The Scout's screenshot (references/screens/pin-worth-queue.png) is the tilted hero crop; the clearest flat view is in the "Visual design" module (the large dashboard on the tablet mockup, about 37,100 px down the page). That flat view is faded to black toward its bottom, so the third row is dim. The tilted view is full brightness but skewed. I used both and say which below. My own screenshots are in worth-queue/ (see end).

Units used below: "d-px" = display pixels at the 1150-wide image as shown on Behance. The whole dashboard app card is about 765 d-px wide (66% of image width). The queue panel is about 395 d-px wide (52% of the app card, 34% of the image). Ratios are the reliable part; absolute px are not real UI pixels.

## Layout
- Where the queue sits: bottom-right panel of a bento dashboard. Page order inside the app card: Risk Overview header, a row of a hero alert card plus 2x2 KPI tiles, a row of Monitoring alerts table plus bar chart, then a bottom row of a narrow CODI assistant card and the wide Verification queue panel (about 2 columns wide against the assistant's 1). All panels are rounded cards on a warm off-white app ground, separated by a gap of about 0.2 of a row pitch.
- Queue panel structure, top to bottom: title row (icon tile + title left, segmented filter chips right), column header band, three data rows (six in the data, three shown). No footer, pagination or bulk bar visible.
- Row pitch (one data row, centre to centre) = 40 d-px = 1.0 unit (est.). Everything below is a ratio to it:
  - Column header band 0.45; gap title row to band 0.85; gap band to first row 0.88.
  - Filter chip height 0.375. Status pill height 0.275. Check tile 0.30 square. Initials avatar 0.43 square. Row checkbox 0.20 square.
  - Panel width about 10 row units. Panel corner radius about 0.4 unit.
- Table columns, as fractions of panel width from its left edge (est.): row checkbox at 0.055, initials tile at 0.105, business name and sub-line from 0.144, five-check cluster 0.36 to 0.53 (header "SOS | EIN | KYC | BNK | WL"), Worth Score at 0.60, Status at 0.71, SLA right-aligned to about 0.93. Seven columns (select, business, five checks as one column, score, status, SLA).
- Rows: two-line first cell (name, then "WR-20477 . Services" as id and category). No row divider lines. Rows are separated by whitespace only. The header is a filled rounded band, not a ruled line.
- Checklist card position: it is not inside the table. It floats over the right edge of the app card, overlapping the app card and the dark device bezel behind it, anchored roughly at the height of the queue filter row, so it reads as a callout pinned to the queue. Card is about 137 d-px wide by 144 d-px tall (about 3.4 row units wide, 3.6 tall, near square), 12% of image width.

## Type (with the licence of each family)
- Stated on the project's own typography board (not a guess): "Plus Jakarta Sans", weights Regular, Medium, Semi-bold. Open licence (SIL OFL), free. The UI text in the dashboard is consistent with it (geometric-humanist sans, single-storey 'a' absent, round 'g' with open tail, tight tracking on larger sizes). Treat as stated for the sans, est. for where each weight lands.
- The project also uses a transitional-style italic serif for accent words in headlines. Not part of this scope and not to be taken (Art Director's instruction). Not measured further.
- Chart axis numerals (W1 to W7, 100/200/300) are a monospace face, guess: a Courier-like or Space Mono-like mono. Unknown licence. Not in the queue; mentioned only because it shows the "$15.9K"-style figures are also set mono in the alerts table. Queue figures are not mono.
- Queue type, as a ratio to row pitch (1.0) and to image width, all est.:
  - Panel title "Verification queue": 0.33 of row (about 13 d-px, 1.1% of image width), weight 500, tracking slightly tight (about -0.01em), sentence case, ink colour.
  - Business name: 0.26 of row (0.9% of image width), weight 500, ink.
  - Sub-line "WR-20477 . Services": 0.19 of row, weight 400, muted grey, same line height as a caption (about 1.3).
  - Column header labels: 0.18 of row, weight 500, muted grey-brown, sentence case (not uppercase), left aligned; "SLA" right aligned. The check-column header uses pipes as separators ("SOS | EIN | KYC | BNK | WL"), one abbreviation positioned over each tile.
  - Worth Score numerals "654 / 742 / 548": 0.26 of row, weight 600, ink, left aligned. Tabular feel but not mono.
  - Filter chip label: 0.19 of row, weight 500; count 0.19 of row, weight 400, grey.
  - Status pill text: 0.19 of row, weight 500, sentence case, no tracking added.
  - SLA values: 0.19 of row, weight 400 muted; urgent value weight 500 in rust.
- Checklist card type (ratio to the queue name text, which is 1.0): title 1.1, item labels 1.0. Title weight 500, items weight 400. All sentence case.

## Color system
Stated on the project's palette board (hex printed on the board, so not est.): Charcoal black #0A0A09, Neon green #BEF264, Pastel green #E2EEB7, Yellowish orange #F2C14E, Beige #F8E6B4, Off white #F6F3EE, Grey #EAE7E1, Slate grey #A3A39B, White #FFFFFF. Everything else below is est. by eye, for the queue parts.
- Grounds: app ground warm off-white (about #F5F2EA); panel ground near white (about #FCFBF8) with a very faint 1px warm border (about #ECE8DE); column header band beige-grey (about #F3EFE6); avatar tiles and icon tiles the same beige-grey (about #EEEAE0). The checklist card is the inverse: charcoal (about #0B0B0A, essentially the stated #0A0A09), sitting over a black page so it only separates where it overlaps the light app card.
- Text: ink about #1A1A18; muted about #8F8A80; sub-line grey about #A29D93.
- Accent use is strict: neon green is used only for "pass / good" signals (check tiles, positive delta chips, the solid Auto-approved chip). Amber is used only for "waiting / pending". Rust red only for "needs attention / time-critical". No blue anywhere in these parts. Share of queue panel area that is accent: under 5%.
- Selected filter chip: charcoal fill (about #262624, a lifted version of the stated charcoal) with white text.

## Motion
Not measured (static images). See Not measured.

## Interactions
Not measured (static images). See Not measured.

## Section anatomy

### 1. Verification queue
- Title row: a 15 d-px (0.38 unit) rounded-square icon tile (beige-grey fill, list glyph in muted ink) then the title "Verification queue". Filter chips sit right on the same baseline.
- Segmented filter, as seen in the tilted full-brightness view: four chips "All 6", "Needs review 1", "Docs pending 2", "Approved 2". They are NOT a joined segmented control. They are separate chips with a gap of about 0.1 unit (4 d-px), each fully rounded (radius about 0.45 of chip height, near pill).
  - Chip widths, est. (d-px, flat view): All 6 = 27, Needs review 1 = 58, Docs pending 2 = 60, Approved 2 about 52. Width is content plus equal side padding of about 0.5 of chip height. Chip height 15 (0.375 unit).
  - Unselected: transparent or white fill, 1px outline in warm light grey (about #E4E0D6), ink label.
  - Selected ("All 6"): charcoal fill, white label, count in light grey (about #A9A9A4). The selected chip is the shortest, so it reads as a dot of weight at the left end of the row.
  - Count: sits inside the same chip, after the label, separated by a thin space (about 0.4 em), smaller-looking because it is lighter and grey (about #9B968D), same size as the label, weight 400. It is not a separate badge, bubble or circle. The count never changes colour by status.
- Column header band: filled rounded rectangle (radius about 0.2 unit) spanning the panel inner width; labels as described under Type. It does not stick or show sort arrows in this image.
- Row anatomy (left to right): empty checkbox (8 d-px rounded square, 1px light grey outline), initials tile "SA / NC / CI" (17 d-px rounded square, radius about 0.3 of tile, beige-grey fill, 2-letter initials in weight 500 muted ink, so square not circular), two-line name cell, five check tiles, score, status pill, SLA.
- Five check tiles per row, each 12 d-px square, radius about 0.3 of tile, gap about 0.2 of tile: pass = neon green fill (about #BEF264) with a thin dark check glyph (about #2F4A0C, looks like the plain "check mark" character rather than a bold svg); pending = pale amber fill (about #F3DDA6) with a dash; blocked = near-black fill (about #1E1E1C) with a white "!". Row 1 shows 4 pass + 1 pending (dash). Row 2 shows 5 pass. Row 3 shows 3 pass, 1 pending, 1 blocked.
- SLA column treatment (the "2h left" item): plain text only. No countdown bar, ring or icon. Right-aligned under a right-aligned "SLA" header. Three states seen: "2h left" in muted grey weight 400 (row with Docs pending); "Done" in a lighter muted grey (row with Auto-approved); "45m left" in rust red (about #B03A12) weight 500 (row with Needs review, the most urgent). So colour carries urgency, not a shape. The urgent threshold is somewhere under 2h; I only see two data points.
- Row actions: none visible. No kebab, button, chevron or hover-reveal control on any row. The only per-row control is the left checkbox. The only kebab (three dots in a 15 d-px beige tile) is on the neighbouring CODI assistant card, not the queue. Row actions and bulk action bar: not seen.
- Flat view note: the whole lower app card fades to black via a gradient overlay, so row 3 and the bottom of the panel are dim. That fade is a presentation effect of the mockup, not a design feature of the table.

### 2. Status pills (all variants visible)
Shared geometry (all light-ground pills): fully rounded (radius = half height), height about 0.275 of the row pitch (11 d-px; about 1.0 of check tile), padding-x about 0.6 of pill height, leading dot (about 0.27 of pill height, solid, same colour as the text), 0.4 of pill height gap dot to label, sentence-case label weight 500 at about 0.55 of pill height. Fill-only (no outline), tinted fill with dark same-hue text. Width is content-driven.
- Docs pending (amber, waiting): fill about #F9E8C4, text and dot about #8A5F0B. In the filter row the same wording appears as a plain outlined chip.
- Auto-approved (green, done well): fill about #E5F1CC (close to the stated pastel green #E2EEB7), text and dot about #3F6B12.
- Needs review (rust, attention): fill about #FBE3D6, text and dot about #B03A12.
- Done: not a pill. Plain muted text in the SLA column. This is the only "finished" cue next to Auto-approved.
- Solid chip variant, hero card (dark ground): "Auto-approved . 2m 14s" on the floating "742 Worth Score" card: neon green solid fill (stated #BEF264), dark ink text about #1A2E05, weight 500, larger than the table pills (height about 0.55 of row), no dot, and carries a time value after a middle dot. Reads as the strongest, final-state version.
- Delta chips (not status but same family): "+9.2%", "+4 pts", "-38%", "+12.4%" small neon-green solid chips with dark text. Count chip on "Monitoring alerts 4 open" same lime fill.
- Dark-ground pill set (hero "problem" mock, same design language):
  - "Stalled . Day 9 of review": amber text (about #E9BE4E) on a dark amber tint (about #352D1A), with a leading amber dot, height about 0.9 of the check tile at that scale.
  - "Received": soft green text (about #A8D86A) on dark green tint (about #26301D). "3 reminders": amber text (about #E5B94D) on dark amber tint (about #352D1A). "Missing": coral text (about #F07B6E) on dark red tint (about #3A2222). These three sit right-aligned inside 40 d-px-high dark list rows, no dot, label only.
  - "Written off": outlined variant: coral text, dark red tint fill, 1px coral border at low alpha (about 35%), larger rounded rectangle (radius about 0.3 of height), not a full pill.
  - Pattern: dark pills are the light ones inverted, a tint at roughly 15 to 20% alpha of the hue behind a lighter, more saturated text.
- No locked, lock-icon, grey "closed" or neutral pill is visible anywhere in these parts. Worth shows no icon inside any pill, dots only (and the dash/check/! inside the check tiles). So for pending, settling, final and locked there is no direct source: nearest are amber for waiting, green solid for final, plain muted text for done.

### 3. Checklist card ("Verification . 5 of 5 passed")
- Ground: charcoal (about #0B0B0A), rounded corners about 0.095 of card width (13 d-px), near square (137 w by 144 h d-px). No visible border; a soft, wide, dark shadow only shows where it overlaps the light app card. Floats at roughly 2 to 3% above the queue filter row.
- Title row: "Verification . 5 of 5 passed" as one line, white, weight 500, with a middle dot separator. The progress count is plain text inside the title. The "5 of 5" is not highlighted, coloured or set larger.
- Progress indicator shape: none dedicated. No bar, ring or segmented strip on this card. Progress is carried by the title text plus the five identical neon check tiles. (For contrast, a separate dark card in the problem mock does use a bar: "Checks complete 3 of 5" with a thin amber fill bar, about 3 d-px thick, fully rounded, filled to 60%, on a dark grey track about #2B2B29, label left in muted grey, "3 of 5" right-aligned in white weight 500. That card also has a name row with a beige initials tile, an amber "Stalled" pill, a hairline divider and a clock-icon line "Still waiting on a bank statement". It is the partial-progress counterpart to the all-passed card.)
- Item rows (5): each is a 12 d-px rounded-square neon tile (radius about 0.3 of tile; fill stated #BEF264) containing a thin dark check glyph, then a label, left aligned, white at about 85% (about #E6E6E1), weight 400. Labels are short noun phrases: "Secretary of State", "IRS . EIN match", "Owner KYC", "Bank account", "Watchlists". There is no meta line, timestamp or secondary text on any item. No row dividers.
- Spacing ratios (to the 12 d-px tile = 1.0, est.): row pitch 1.75; tile to label gap 0.54; card side padding 1.08; top padding to title centre about 1.6; title centre to first item about 1.9; last item to card bottom about 1.5; card width about 11.4; card height about 12.
- Failure, pending and partial states of this card are not shown. The check tiles in the table show the logic (pass/pending/blocked) but the card itself only shows 5 of 5.

## Signature techniques (3 to 5, rebuildable from scratch)
1. One status-pill recipe, three hues. Build a single pill class: height about 0.28 of the row height, radius full, padding-x 0.6 of pill height, a dot of 0.27 of pill height before a sentence-case weight-500 label. Colour only through two custom properties per state (tint fill, deep ink). Amber tint with ochre ink, green tint with forest ink, rust tint with brick ink. Add the dark-ground twin by swapping to about 15 to 20% alpha tint behind a lighter ink. Same geometry in both grounds, so every state reads as one family. Final state gets the solid variant (accent fill, dark ink, label plus value).
2. Detached filter chips with trailing counts. Not a joined bar: separate chips about 0.375 of a row high, 0.1 unit apart, fully rounded. Selected = ink-filled with white label and light-grey count. Unselected = 1px outline, ink label, count in 400 weight grey inside the same chip. The count is just text after a thin space, so the control stays quiet and the selected chip is the only dark object in the row.
3. A tiny status tile reused at two scales. A 12 px rounded-square tile (pass: neon with check; pending: amber with dash; blocked: charcoal with "!") appears five times per table row as the check cluster, and again in the dark checklist card as the item bullet. One atom, two grounds. Keep the accent for "pass" only so it never becomes decoration.
4. Row without rules, header as a band. Two-line identity cell (name over "id . category" in muted), a rounded filled header band, and no row dividers: the 1.0 unit pitch plus whitespace makes rows. Urgency is a text colour only in the last column (muted default, rust for the smallest time, lighter grey for "Done"), so the eye finds the one red value without a badge.
5. Inverse callout card breaking the container. A near-square charcoal card with a title that carries the count ("Verification . 5 of 5 passed"), five tile-plus-label rows, no dividers, no meta, pinned so it overlaps the edge of the light panel it summarises. The contrast of dark card over light table makes the neon tiles the loudest thing on the screen while the table itself stays calm. A second, partial-progress version uses a 3 px amber bar with a "3 of 5" label row instead of the tiles.

## Not measured
- Motion: any entrance, count-up, check animation, progress fill, pill transitions or the card float-in. Not visible in stills.
- Hover, focus, active and selected-row states of chips, rows, pills and checkbox. Only the static selected chip ("All 6") is visible.
- Row actions, bulk action bar, sort arrows, pagination, expanded row, empty state, loading state: none shown.
- The 390 layout of the queue, the filter and the checklist card: not shown in the images (the project is a desktop mock).
- Real UI pixel sizes: the images are scaled mockups, so only ratios are meaningful.
- Real colours: all hex values marked est. come from reading a screenshot, not a colour picker. The nine palette hexes marked "stated" are printed on the case study's own board.
- Fail, pending and partial states of the checklist card, and the lower rows of the queue (dimmed by the gradient overlay in the flat view; row 3 and the Approved rows are readable only in the tilted view, partly).
- Any locked or closed state with an icon: not present.
- The case study's italic serif accent words and its other sections: out of scope and not read for values.
- The "Approved 2" chip is only readable in the tilted view; its width is a guess.

## Screenshots (mine, rendered crops of the project page, for measurement; not the project's files)
Folder: C:\Users\varun\digital-heroes-automation\projects\essarnooristani\references\deconstruct\worth-queue\
- flat-dashboard-1440.png: flat dashboard at 1440, whole app card
- flat-queue-zoom.png: queue panel, 3.2x zoom of the 1150-wide image (soft, upscaled)
- flat-checklist-zoom.png: checklist card, 3.4x zoom
- tilted-queue-1440.png: the tilted full-brightness queue and card, same crop as the Scout's pin screenshot
- tilted-filter-zoom.png, tilted-pills-zoom.png: 4x zooms of the filter chips, header band, SLA and pills
- dark-harbor-card-zoom.png: dark partial-progress card ("Checks complete 3 of 5")
- dark-docs-pills-zoom.png: dark-ground pills (Received, 3 reminders, Missing)
Zoomed shots are upscaled from 1400 px source, so edges are soft; colour and proportion reads are valid, exact pixel edges are not.
