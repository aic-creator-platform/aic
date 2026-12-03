# Deconstruction: Ramp home, section donor (https://ramp.com)
Scope: section donor, not the whole site. Parts measured: (1) nav bar and 390 menu, (2) hero, (3) live counter strip, (4) the rounded product panel cards lower on the page, (5) the 390 hero. Measured: 2026-12-02, at 1440x900 and 390x844 (desktop Chromium, scrollbar hidden, mouse parked in a corner). All values are computed styles or sampled over time unless marked "est.". Colours are shown as evidence of the system, not for reuse. Nothing of Ramp's code, images, text or font files was saved.

Screenshots are in `C:\Users\varun\digital-heroes-automation\projects\essarnooristani\references\deconstruct\ramp-home\`:
- 1440: `01-hero-1440.png`, `02-docked-strip-1440.png`, `03-platform-1440.png`, `04-platform-b-1440.png`, `05-recs-1440.png`, `06-systems-1440.png`, `07-systems-b-1440.png`
- Hero collage as nine frames across the 13s loop: `hero-video-t0_5` to `hero-video-t12_5` (each `-1440.png`)
- Card scenes over time: `cards-time-100ms` to `cards-time-9000ms` (each `-1440.png`)
- Dot field near the cursor: `dotfield-cursor-1440.png`
- Hover pairs: `nav-seeademo-default-1440.png` / `nav-seeademo-hover-1440.png`, and the same for `nav-getstarted`
- 390: `10-hero-390.png`, `11-menu-open-390.png`, `12-hero-390-top.png`, `13-hero-390-panel.png`, and four collage frames `hero-video-mobile-t1/3_5/6/8_5-390.png`

## Layout
- Page container: max width 1536 (screen-2xl), side padding 16 at 390, 32 at md, 48 at lg, 64 at xl. At 1440 the content column is 1312 wide, starting at x=64. Header, hero text, panel and cards all share that one column.
- Hero section: starts under the 62px header, 1012px tall at 1440 (text block, then the collage panel). The text block is top-aligned left, not centred. Vertical rhythm inside the hero (1440): label chip top at y=138, h1 top at y=189 (32px below the label), subline 24px below the h1, email combo 32px below the subline, collage panel 48px below the combo, panel 586px tall.
- Hero text column: h1 max width 1050, subline max width 531, email combo 450 wide. Everything is left-aligned to the 64px edge; the right half of the first screen above the panel is empty except for the dot field. That emptiness is deliberate and is what the collage panel fills.
- Product cards section (below the logo band): H2 block, two buttons, then a grid with 24px gaps: row 1 is 2 columns (644 x 483 each), row 2 is 3 columns (421 x 526 each). Same 1312 column.
- Section rhythm: sections are separated by large spacers (about 60 to 130px of air between a card grid and the next heading). No section backgrounds on the first three; the cards carry the only tint on the page.
- 390: single column, 16px gutters. Hero stacks label, h1 (two lines), subline, email field above a full-width button, then a square collage.

## Type (with the licence of each family)
- **Lausanne** (the site calls it Lausanne; it is the TWK Lausanne family by Nizar Kazan, which a search suggests is sold through Weltkern). Self-hosted in several weights (300, 350, 400, 700 are declared) but only weight 400 is used for everything in scope, with the stylistic set ss01 switched on (`font-feature-settings: "ss01"`). Licence: commercial. I could not open a foundry licence page, so the exact web licence terms are not verified. The Art Director should not plan on using it.
- **Inter**: appears only inside the mocked UI crops (14px, weights 400 and 600). Open licence (SIL OFL), free.
- **IBM Plex Mono** and IBM Plex Sans are declared in the font list but nothing in scope uses them. The mono caps labels you expected (MATCHED etc.) are not mono. See hero.
- One weight everywhere. Hierarchy comes from size and from a two-tone colour split (full black plus 60% black), not from bold.

Scale (all Lausanne 400, tracking is near zero):

| Role | Size / line height | Tracking | Notes |
|---|---|---|---|
| h1 (headline-xl) | 64 / 64 at 1440, 40 / 42 at 390 | -0.01px (effectively 0) | measure 1050 max, one line at 1440; line height is 1.0 so a two-line h1 at 390 is tight |
| h2 (headline-m) | 40 / 42 | -0.005px | max 755; second sentence in 60% black |
| Card title h3 (headline-xs) | 24 / 28 | normal | max 300 wide; 20px between 1280 and below on the 3-up row; two-tone |
| Subline (body-l) | 18 / 24 at 1440, 17 / 23 at 390 | normal | 60% black; max 531 |
| Nav links | 14 / 14 | normal | |
| Nav buttons | 14 | normal | |
| Email input and its button | 16 at 1440, 15 at 390 | normal | |
| Label caps (body-m, body-xs) | 10 / 22 (labels), 10 / 19 (chips) | +0.5px in the hero label, +0.18px in the strip | uppercase |

- The h1 element's box is 46px tall inside a 64px line height (a "leading-trim" utility). The line box is trimmed to the cap height so the label above and the subline below are spaced from the glyphs, not from empty leading.
- The 10px caps label is the smallest text on the page and it is used for the hero label, the strip and the chips. It is large enough because it is in black or 60% black on white.

## Color system
- Ground: white page (#ffffff). Text: near-black warm (#0c0a08). Secondary text ("hushed"): the same black at 60% alpha. Never a mid grey hex, always the black at alpha.
- Hairline: black at about 10% alpha, 0.8px (so it renders as a fine line at 1x). Used on the email combo, the collage panel, every card and the arrow chips. The header's bottom rule is fainter (about 5%).
- Warm grey panel tint: #f4f2f0. Used for the cards, the "View Demo" button, the hero chip (and the same family as the grey ground inside the collage video). The chip behind the strip numbers is black at 5%.
- One accent: a lime (#e4f222), used only for the primary action (See a demo, the email submit, "Switch in days, not months") and as small highlights inside the UI crops (Move money, Create report). Lime hover is lighter (#f5ff78).
- Dark action: Get started in the nav is #1a1919 on white text, hover #202020.
- Black used as an accent on the hero chip and card UI; no second colour anywhere in scope. The only other hues are inside the product UI crops (green Approve, red negative figures, blue bars).
- Hero bottom edge: a 200px white fade (transparent at 55%, white at 89%) sits over the bottom of the hero so the dot field dissolves into the page.

## Motion
Libraries seen: Next.js with Motion (framer-motion) mounted, NumberFlow (`number-flow-react`) for every live number, a WebGL canvas for the dot fields, and looping WebM video for the collage. Not seen: GSAP, Lenis (smooth scroll), Three.js by name (a WebGL canvas exists but I could not identify the library).

- Load: no staggered text reveal or entrance transforms on the hero text. The page appears as is; all motion is the looping video, the dot field and the numbers.
- Hero collage: one 13.03 second loop (looped, muted, autoplay), a pre-rendered video, not DOM. Different 2624x1360 (desktop) and 1360x1360 (mobile) files. Details under Signature techniques.
- Dot field: WebGL canvas behind the hero (1440 x 1012, same size as the section), sparse twinkle: a different set of dots is faintly visible each frame (649 versus 645 dots in two shots 2.5s apart), intensity roughly 3% to 14% black. A soft empty patch appeared around the pointer in a capture (`dotfield-cursor-1440.png`), so it probably reacts to the cursor; I did not confirm this quantitatively.
- Live numbers (strip and hero chip): NumberFlow. Transform timing 900ms with a linear() curve that reaches half way at about 0.25 of the time (fast start, long soft landing, effectively ease-out), opacity timing 450ms ease-out, animation on, `respectMotionPreference` on. Digits roll individually (the strip screenshots catch them mid-roll with a digit above and below).
- Counter tick: every counter in the strip updates at the same moment, about every 1.0 to 1.1 seconds (observed at 0.26s, 1.08s, 2.16s, 3.22s). Each tick adds a small random step to each value (for example +1 on the small counters, +100 to +160 on the large ones). The hero percentage chip changes far less often and only in its last digit.
- Strip marquee: the list is rendered twice and moved with JS (a translateX transform, not a CSS keyframe), leftwards at about 20.4px per second, linear and continuous. One full set is about 1850px, so a loop is about 90 seconds.
- Hover: nav text colour transition 0.24s with a symmetric curve (cubic-bezier(.45,.05,.55,.95)); buttons 0.3s cubic-bezier(.4,0,.2,1) on colour and background. No transforms, no shadows, no scale on any button.
- Scroll: the header does not change state on scroll (same white 50% bar with 25px backdrop blur at 0 and at 700px). The counter strip changes from fixed to in-flow at a scroll threshold (see Interactions). No scroll-triggered entrance on the cards (opacity and transform sampled per frame for 1.6s after a scroll jump: unchanged, 1 and none).
- Card scenes: the UI crops animate on their own time loop, not on scroll (see Signature techniques).
- Reduced motion: NumberFlow declares it respects the preference. I did not test the video, canvas or marquee under reduced motion.

## Interactions
- Header at 1440: fixed, 62px tall, z 300. Two layers: a 25px backdrop blur layer, and a white bar at about 50% alpha with a 0.8px bottom hairline (about 5% black). Content is the 1312 column: logo (75 x 20 SVG wordmark) at x=64; four dropdown triggers (Products, Customers, Partners, Resources, each a 44px tall button with 12px side padding, 14px text, 6px radius, chevron after the label) and Pricing (plain link, same box); on the right a ghost Sign in, a lime See a demo and a dark Get started.
- Nav buttons at 1440: all three are 34.4px tall with 16px side padding (so 74.8, 106.9 and 103.3 wide), 6px radius, 14px text. Sign in has no visible fill at rest (white at 5% on white) and fills lime on hover. See a demo is lime (#e4f222), hover lighter lime (#f5ff78). Get started is #1a1919 with white text, hover #202020. The gaps are 16px between Sign in and See a demo and 16px between See a demo and Get started. Hover pairs saved for See a demo and Get started.
- Menu at 390: header stays 62px; the right side is a 40 x 40 square button (6px radius, black at 5% fill) with a three line icon that becomes an X when open. Open menu is a full-screen white sheet under the header (782px tall at 844) and the page behind is scroll locked. Five 64px rows, 16px gutters, 16px text: Products, Customers, Partners, Resources with a right chevron, Pricing with none; each row is separated by a 0.8px hairline (full width of the 358px column). The sign-in group is pinned to the bottom with 24px below it: Sign in (dark, 171 wide) and See a demo (lime, 171 wide) side by side with a 16px gap, then Get started full width (358) underneath with a 16px gap, all 50.8px tall, 6px radius, 15px text. Open and close are instant: I sampled the sheet every frame and found no opacity, transform or clip animation, only a swap within one frame. Chevrons rows open a sub panel (not opened).
- Counter strip behaviour: on desktop it is `position: fixed` to the bottom of the viewport (z 50, full width, white, 0.8px top hairline) while the hero is on screen. An empty 38px placeholder with the strip's content sits in the document directly under the collage panel (64px gap below the panel). When that placeholder's natural position scrolls up into view (at about 213 to 250px of scroll at 1440x900), the strip switches to static and rides in the flow just under the panel, and from then on scrolls away with the page. So it is pinned to the bottom of the first screen only, and docks beneath the collage. It is not sticky and not a part of the hero's own box. Screenshot of the docked state: `02-docked-strip-1440.png`.
- Email field: an `input type=email` with the placeholder "What's your work email?", inside a combined pill. Not typed into or submitted.
- Cards (lower section): each card is a link; I found no hover change on the card shell, arrow chip, or crop in computed styles. The crops are not interactive in the sense of controls.

## Section anatomy
1. Nav (1440): single row, logo left, five links left-aligned after it, three buttons right, all inside one fixed translucent blurred bar.
2. Nav (390): logo left, square menu button right, full-screen white sheet with list rows and three stacked buttons.
3. Hero text: tiny caps label with a live-figure chip, then a 64px one-line h1, an 18px subline with a dotted-underlined footnote word ("banking*"), then the email combo.
4. Hero collage: a 1312 x 586 panel in a 12px radius, 0.8px hairline frame, holding the looping video of floating UI windows that ends on a full product screenshot.
5. Counter strip: fixed 38.8px bar across the bottom of the first screen: a pinned label cell with a six dot icon, then a marquee of label plus chip pairs, edges faded.
6. Product cards: heading and two buttons, then a 2-up grid of large cards and a 3-up grid of smaller ones, each card a grey tinted rectangle with a title top-left, an arrow chip top-right and an animated UI crop that bleeds off the bottom and right edges.
7. 390 hero: the same text stack at 40px, the email field and button stacked, a square collage re-edited from the same footage, the strip as two rows.

### Hero detail (1440)
- Label line: the caps label "US CORPORATE PAYMENTS PROCESSED BY RAMP:" in 10px Lausanne uppercase, +0.5px tracking, 100% black; then a 6px gap and the chip. Chip: 75.5 x 19, #f4f2f0 (warm grey), 4px radius, 6px padding, the number "1.0200825%" at 10px with tabular figures, black text. The figure is a live NumberFlow value with seven decimals that ticks. Whole row is 19px tall.
- h1: "Time is money. Save both." 64px/64px, 400, one line (about 740px wide inside a 1050 max), black. The subline is 60% black with a spaced en dash, a dotted underline on "banking" and a superscript asterisk.
- Email combo: 450 x 61.6. Outer pill: 12px radius, 4px padding, 0.8px hairline (about 10% black), background black at about 2.4% alpha (reads as a barely grey tray). Input: 260 x 52, no border or background, 16px text, 20px left padding, placeholder in grey. Button: 176.5 x 52, 8px radius (so inner radius is 12 minus 4), lime #e4f222, 16px black text "Get started for free", hover #f5ff78 over 0.3s. Nested radius is correct (outer 12, inner 8) and the 4px tray makes the button look inset.
- Collage panel frame: 1312 x 586 at x=64, border 0.8px hairline (about 10% black), 12px radius, overflow hidden. The video fills the frame (1310.4 x 584.3) with a 12px radius of its own. Aspect 1312:585.
- Dot field (the page ground around the panel): the dots are 12px apart on both axes (measured from centre to centre, columns at 1001.5, 1013.5, 1025.5 and rows at 130, 142, 154), each about 1.5px across and very pale (about 3% to 14% black), covering the whole hero section behind the text and the panel.
- Dot pitch inside the video: same 12px pitch, same pale dots, so the video's ground reads as continuous with the page's dots; the grey ground of the video is the warm grey family (#f4f2f0, est. from the frames).

### Collage contents (frames saved, loop is 13.03s)
- Windows are white, near borderless (a very faint edge and soft shadow, est.), square-cornered or lightly rounded, and each carries four solid black corner dots about 3px across, like selection handles, placed exactly on the four corners of the window.
- Labels in the windows are uppercase sans (the same Lausanne style, not mono), small: about 10 to 11px for window titles (ANALYZING RECEIPT, MATCHING..., FETCHING RECEIPT..., CHECKING POLICY, ROUTED FOR APPROVAL, SCANNING FOR FRAUD, AUTO-CODING, MATCHING TO P.O.), and about 13px for the bigger MATCHED label that carries a small green dot. All est. from the frames at 1x. I did not see a "FLAGGED FOR REVIEW" label in nine sampled frames; it may sit between samples.
- UI text inside the windows: body at about 7 to 10px (est.), row text in the invoice at about 6 to 7px. Because it is video, this text is not selectable and is tuned to be read as texture, not read.
- Story over the loop: a black card on a white rounded tile (t=0.5), the card tilts back and five tasks fan out around it in 3D perspective (t=2 to 3.5: analysing a receipt, matching, fetching receipt, checking policy, routed for approval), the card slides away and a single invoice appears (t=5), a matching window and a scanning window and an auto-coding window land over it (t=6.5 to 8), then the scene cross-fades to a full product dashboard in a browser frame with a card overlapping its corner and a phone window overlapping its right edge (t=9.5 to 12.5), then loops.
- Overlap: windows sit at different depths, are skewed in 3D during the move, then straighten; the dashboard scene shows three levels of overlap (browser, card, phone) with the phone and card bleeding past the edge of the browser frame and the card cut off by the panel's bottom edge.

## Signature techniques (3 to 5, rebuildable from scratch)

### 1. A pre-rendered product film in a hairline panel, instead of a static screenshot
How: a 12px-radius frame with a 0.8px hairline (10% black) holds a muted looping video (13s) of floating white windows on a warm grey ground with a 12px dot pattern. Windows have four black corner dots and small caps titles. The loop tells one story (task windows fan out, converge on an invoice, resolve into the real dashboard) so the panel is both hero image and explanation. A separate square edit is served at small widths. Rebuild: render the scene in After Effects or Rive or a canvas, export WebM and MP4 at 2x, keep the text inside crisp by designing at 2624 x 1360 for a 1312 x 586 slot, `autoplay muted loop playsinline`, no controls, aspect-ratio fixed so there is no layout shift. For the brand version, redraw the windows with the client's own data (matched, flagged) in their own type.

### 2. A twelve pixel dot field that is part of the ground
How: a full-bleed WebGL canvas behind the whole hero draws a 12px-pitch dot grid with a very pale, twinkling dot colour and a soft reaction near the pointer; the same dot grid is baked into the video ground so the panel feels like a window into the same surface. A 200px white gradient at the hero's bottom edge dissolves the dots into the page. Rebuild: a canvas 2D or WebGL grid, one dot every 12px, radius 0.75, colour black at 3 to 14% alpha, random per dot twinkle on a slow timer, optional pointer fade within about 100px, plus a CSS `linear-gradient(transparent 55%, white 89%)` over the bottom 200px. Use `prefers-reduced-motion` to freeze it.

### 3. The pinned live strip that docks into the page
How: a 38.8px bar (white, 0.8px top hairline) is fixed to the bottom of the first screen. Its left cell is a pinned label (six-dot spinner icon, 10px caps, white background, right hairline) and the rest is a marquee of "LABEL: [chip]" pairs moving at 20px/s (linear, JS-driven translateX on a duplicated list), with 79px white fades at both ends. Each chip is 19px tall, 4px radius, 6px padding, black at 5% fill, tabular figures. A NumberFlow counter updates every chip about once a second, digits rolling 900ms with a soft-landing curve. When the strip's in-flow slot (a placeholder under the collage) reaches the viewport, it switches from fixed to static and docks under the panel. Rebuild: an IntersectionObserver on the placeholder toggling `position: fixed` and `static`; a duplicated `ul` with a requestAnimationFrame translate; for numbers use NumberFlow or per-digit CSS rolling columns with `font-variant-numeric: tabular-nums`. At 390 the strip becomes two rows (label centred on top, marquee beneath), 64.8px tall.

### 4. Warm-grey product cards whose crops bleed off the edge
How: each card is a link, 12px radius, 0.8px hairline, background #f4f2f0, overflow hidden, 644 x 483 (2-up) or 421 x 526 (3-up) with 24px gaps. Title block top-left: 32px padding (24 on the right), a 24/28 h3 that is two-tone (the first words black, the rest 60% black), and a 36px white arrow chip (6px radius, hairline) top-right. The UI crop is absolutely positioned to fill the card, starts below the title and runs past the bottom and right edges so the interface looks larger than its frame; on some cards a bottom 20% white-to-transparent gradient and a side gradient soften the crop edge. Inside the crop, a looping scene plays (a chat bubble with receipts, a form filling in, a rotating card, an integrations grid with logos). Scenes are on a time loop, not scroll-driven. Rebuild: card `overflow:hidden`, crop as an absolutely positioned image or canvas offset from the bottom-right, edge fades via gradients.

### 5. The nested pill field and one-weight, one-accent restraint
How: the email field and button are drawn as a single tray (12px radius, 4px padding, 0.8px hairline, 2.4% fill) containing a borderless input and an 8px-radius lime button inset by the tray padding. Hierarchy comes from one weight, the 60% black second line, and one lime. No shadows, no gradients on buttons, no scale on hover (just the lime lightening). Rebuild: `padding:4px; border-radius:12px; border:0.8px solid rgb(0 0 0 / .1); background:rgb(0 0 0 / .024)` with a child button `border-radius:8px`.

## Design tells to clean up before rebuilding (AI-slop and cliche markers)
- Full-stop headline: "Time is money. Save both." (the h1 is two short sentences ending in full stops; also "One platform for all of finance." in the next section).
- Colour change inside headlines: the h2s and card titles switch to 60% black mid-sentence (for example "Cards & Expenses | that handle themselves"; "One platform for all of finance. | Agents for every workflow, working 24/7."). It is a house device across the site.
- Spaced en dash in the subline: "banking* – in the blink of AI" (the character is an en dash, U+2013, with spaces; read it as the em dash habit).
- Footnote asterisk with a dotted underline on "banking*".
- Triplet and list rhythm in the subline ("Cards, expenses, bill payments, and banking").
- Tagline pun: "Time is money. Save both." and "in the blink of AI".
- Live-number theatre: a figure that ticks with no stated source (the strip and the label chip count up continuously, and the values are small random steps).
- Fixed "agents at work" copy that is marketing, not a status.
- The product film uses made-up company data ("Loft Labs Development").

## Not measured
- The collage video is pixels, not DOM: window sizes, label sizes and UI text sizes inside it are estimates from nine desktop frames and four mobile frames, not computed styles. The frame between samples (13s loop, 1.5s steps) was not viewed, so "FLAGGED FOR REVIEW" may exist but was not seen. Window border weights, corner dot diameter, shadow values and the exact grey of the video ground are est. by eye.
- Exact collage motion curves and durations inside the video (when each window enters, what easing, whether the 3D tilt is a true perspective transform): only observable by frame stepping the source file, which I did not extract.
- Whether the dot field reacts to the pointer is based on one image; not quantified. The dot field's shader, speed and twinkle period were not read.
- Reduced-motion behaviour for the video, dot canvas and marquee was not tested.
- Touch behaviour: the 390 view is desktop Chromium resized, not emulated touch, so hover media queries and mouse scripts still run. Real-phone menu gestures, scroll behaviour and iOS video playback not checked.
- The nav dropdown panels (Products, Customers, Partners, Resources) at 1440 and their 390 sub panels were not opened. Keyboard focus rings were not checked.
- The email field's focus, error and valid states were not triggered (I did not type into or submit it). The See a demo and Get started destinations were not followed.
- Card hover on the 2-up and 3-up cards was checked only through computed styles of the card, arrow chip and crop (no change); no default and hover image pair was saved for a card.
- The "Systems that never spoke" scroll scene and sections below the cards were screenshotted but not measured (outside scope).
- The scroll position where the strip docks was measured at 1440x900 only (between about 213 and 250px); the 390 docking point was not measured, only that the strip is fixed at the bottom of the first screen and is 64.8px tall there.
- Lausanne's web licence terms were not read from a foundry page; the search returned conflicting notes on which foundry sells it.
- A first-load intro, cookie banner or chat launcher: none appeared in these sessions, but I did not test a fresh profile or other regions.
