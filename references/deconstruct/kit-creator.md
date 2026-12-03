# Deconstruction: Kit (https://kit.com)
Scope: section donor, two parts only: (a) the creator profile card in the "Earn more with deeper subscriber insights" panel, (b) the portrait proof strip under the hero. Measured: 2026-12-02, at 1440x900 and 390x844 (desktop Chromium at 390, not a touch phone).
Screenshots: C:\Users\varun\digital-heroes-automation\projects\essarnooristani\references\deconstruct\kit-creator\ (home-first-1440, proof-strip-1440, proof-notch-zoom-1440, signals-card-1440, card-top-zoom-1440, card-bottom-zoom-1440, stat-tiles-zoom-1440, handles-zoom-1440, home-first-390, proof-strip-390, signals-card-390).

Read this first:
- The creator card is NOT live HTML. It is baked into one static JPG (1280x896 source, shown at 1312x918) in a 16px-radius panel. No Confirmed pill, stat tile or handle exists in the DOM, so there are no computed styles for it. Every card value below is measured by eye from the 1440 screenshot at the displayed scale (about 1.025x the source) and marked "est.". It does not animate: opacity 1, transform none, no animations, no reveal on scroll (checked on a fresh load while scrolling in).
- The Scout's file kit-creator-card.png is this Signals panel, not the hero. The hero panel is a separate 87s looping product video (an AI landing-page prompt demo) and was not found to contain the creator card.
- The proof strip IS live HTML and was measured from computed styles.

## Layout

Proof strip (computed):
- Sits inside the hero's full-bleed blue wrapper (linear gradient from rgb(2,10,15) at top to rgb(20,66,100) at bottom, with a fine grain texture over it). The strip has no card or panel of its own; portraits sit straight on the gradient.
- Heading block first, centered: top at page y 1461, 128px below the hero video panel, then 40px padding to the carousel. Carousel is full-bleed (1440 wide, overflow hidden), 281px tall, 64px bottom padding to the section end.
- Item: 187px wide, 32px right margin, so a 219px pitch. About 6.6 portraits visible at 1440. The strip is not centered; items are cut off at both viewport edges.
- Portrait: 187x187, square, no CSS radius, no border, no shadow, object-fit fill (the files are already square). Natural source 374 to 1439px square.
- Caption stack under each portrait: 16px gap, then name, 4px gap, then role. All centered, white, max width 187. Captions run to 1 to 3 lines, so item heights vary and items align to the top (self-start); the strip height is fixed at 281.
- 30 unique people, rendered 3 times in a row (90 nodes) for the loop.

Creator card (est., displayed scale at 1440; panel = 1312x918 at x 64):
- Panel: 1312x918, radius 16px, overflow hidden, 64px top margin at 1440 and 40px at 390. Ground is a near-black to deep-blue gradient baked into the image.
- Card: about 347 wide by 502 tall, white, radius about 14px, soft wide shadow (low opacity, large blur, no hard edge). Padding about 16px.
- Card position: left edge at 22% of the panel width (x 291 from panel left), top at about 4.6% (42px from panel top). It overlaps the product window's sidebar and detail pane, so it breaks the window frame rather than sitting inside it.
- Portrait: about 144x143, square, radius about 4px, top-left of the card, 16px from the card edges. The photo is a deliberate motion-smear (long-exposure blur) with a lighter vertical strip on its right.
- Top right of the card: five dark-grey star glyphs, about 18px, about 10px apart, right-aligned to about 19px from the card edge. Under them the Confirmed pill, right-aligned.
- Confirmed pill: about 89x23, full-pill radius, light mint-green fill (about #cdf5d4 est.), green text about 14px weight 500, no icon. Plain text only.
- Name: "Marta Delgado", about 26px, weight about 500, near-black, 16px under the portrait.
- Role line: about 17px regular, near-black, about 12px under the name, a quoted show name plus a role ("Next Start Club" podcast host).
- Bio: 16px, line height about 24.5px, mid-grey, three lines cut with an ellipsis, then a white "Show more" button (about 98x32, 1px light-grey border, radius about 6px, 16px weight 500).
- Handles list (inside the card, below the button): four rows (email, YouTube, website, location), row pitch about 28.5px, icon about 20px (outline icons, YouTube filled), 12px gap to the text, text 16px regular dark grey. The YouTube row adds a follower count "214K" in a small pill: light-grey fill (about #eee), radius about 4px, 12px weight 600, about 12px after the handle.
- Second handles list in the product pane (the "Social" block, right of the card): rows at 40px pitch, icon 16px, handle 12px, count right-aligned in the same grey pill ("214K", "48.6K", "12.9K"), the pill column aligned to one right edge.
- Three stat tiles (sit in the product pane right of the card, not inside it): one white strip with a 1px light border and radius about 8px, about 497 wide by 70 tall, three equal tiles about 165 wide split by 1px hairline dividers. Label 11px grey (with a small info icon on two), value about 16px weight 500 dark, label above value, left aligned, about 14px padding. The third tile ("Click rate 34.9%") is lifted out: about 205x84 (about 1.2x), white, radius about 8px, a soft shadow, overhanging the strip's right edge by about 50px and dropped about 8px, with a faded left edge so it merges back into the strip. Label about 13px, value about 19px.
- A second floated element in the same panel: the "Ask your AI agent" pill button (white, 2px dark border, radius about 8px, sparkle icon) overlaps the card's bottom edge, and a white AI-prompt bubble (monospace body) floats lower right. The card is one of three layers, not alone.

## Type (with the licence of each family)

Live type (computed):
- Proof heading: KitSansFont (custom condensed display grotesk, proprietary, not available to reuse) 40/50, weight 500, normal tracking, white, centered, two lines at 1440 (explicit break after "platform"). At 390: 32/40, four lines.
- Portrait name: Libre Franklin (open licence, OFL) 16px, line height 24px, weight 600, tracking -0.16px, white.
- Portrait role: Libre Franklin 12px, line height 18px, weight 400, tracking -0.16px, white, full opacity.

Baked into the card image (est., guess only): a clean neo-grotesk, looks like Libre Franklin or Inter, both open licences. Not confirmed, because the text is pixels.

## Color system

Evidence only, none of it to reuse. Proof strip: deep-blue gradient ground (rgb 2,10,15 to rgb 20,66,100) with grain, white text, photos at natural colour (a mix of full-colour and black-and-white portraits, no CSS filter, no overlay, no tint). Card: white card on a near-black blue panel, near-black text, one soft green (Confirmed), neutral greys for counts and borders, one bright blue only in the site's buttons. The card reads calm because the only colour inside it is the pill.

## Motion

- Proof strip: a JS-driven marquee, not CSS keyframes. A flex track is moved with translateX every frame; transition is 0s. Direction: right to left. Speed: constant, about 72px/s (measured as 18px per 250ms, steady over 3s, so linear, no easing, about 3.0s per portrait pitch of 219px). The loop works by rendering the 30 people three times (90 nodes); the offset reset was not observed.
- It pauses while the pointer is over the strip (measured 0px/s on hover). It also stops when the strip is scrolled out of view (0px/s off screen, 72px/s on screen at both 1440 and 390).
- It is draggable: a transparent full-size overlay span with cursor grab and grabbing while pressed. Drag behaviour itself was not exercised.
- prefers-reduced-motion: emulating "reduce" did not slow it (still 72.5px/s). The strip ignores reduced motion.
- The carousel wrapper has an opacity transition of 300ms (class transition-opacity duration-300); the trigger was not seen.
- Creator card: no motion at all. It is a still image with no reveal, parallax or hover. All the sense of depth (lifted stat tile, floated card, floated prompt bubble) is drawn into the picture.
- Libraries: no animation library seen for the strip; hand-rolled carousel (class InfiniteCarousel). Next.js image pipeline (webp, lazy).

## Interactions

- Proof strip: hover pauses, drag to scrub. Portraits are not links (no click target seen). No hover image change.
- Creator card: none. It is not interactive (the "Show more" button and "Ask your AI agent" pill are pixels).
- Consent: no banner appeared, so none dismissed. No forms touched.

## Section anatomy

- Proof strip, 1440: centered two-line heading (white, 40/50), 40px gap, full-bleed single row of 187px square portraits at 32px gaps, each with a centered name and 1 to 3 line role, drifting left on a loop. Heading is above the strip, not beside it.
- Proof strip, 390: same carousel, same 187px portraits and 32px gaps (nothing scales), so about 1.7 portraits show with the next one cut by the edge. Heading width is 358px (16px side gutters) and drops to 32/40 over four lines. Marquee still runs at 72px/s.
- Creator card panel, 1440: heading left and two buttons right (not taken), then the 1312x918 rounded panel holding the product comp with the card floated at its left third.
- Creator card panel, 390: the same picture is shrunk to 358x251 (a 390px-wide file is served, no re-cropped mobile art). The card lands about 95px wide, so its text is under 5px and unreadable. Nothing reflows; the picture just scales. This is the weak point of the technique at 390.

## Signature techniques (3 to 5, rebuildable from scratch)

1. Interlocking portrait tiles. Each proof portrait has a small rectangular bite cut into the middle of both its left and right edges, so neighbours read as linked puzzle or ticket pieces across the 32px gap. Measured from the alpha of one file: bite depth about 4.5% of the width (about 8px at 187px), spanning about 42% to 58% of the height (about 30px tall), ends softly rounded (about 2px), outer corners nearly square (about 1% rounding). Rebuild with a CSS mask (a rect knocked out of each side, vertically centered) on square photos, not with pre-cut images, so any portrait fits.
2. A slow, constant, hover-pausable marquee. One row, linear 72px/s right to left, duplicated three times for a seamless loop, paused on hover and when off screen, draggable. Slow enough to read faces and captions, which is why it feels calm instead of ticker-like. Rebuild with a requestAnimationFrame loop on a single translateX and an IntersectionObserver gate; add a reduced-motion stop (Kit's version lacks it).
3. Name plus one-line role under every face. Name 16/600 and role 12/400, both white, 4px apart, centered, 16px under the photo. Credentials (not just names) do the proof work. The photos carry no grade or overlay, so the variety of real portraits (colour and black and white, different rooms) is what makes it credible. Keep the cropping consistent (face centered, chest-up, square) and let the photos differ.
4. A profile card that floats over its own product window. The card is white, about 347x502, radius about 14px, soft shadow, pushed to the left third of the panel so it overlaps the sidebar and detail pane. A smaller pill button straddling its bottom edge and a lifted stat tile (1.2x scale, shadow, faded edge) add two more depth layers. Depth comes from overlap and soft shadow only, no colour. On AIC, build it live in HTML so it stays sharp at 390 (Kit's raster does not).
5. Card anatomy as a quiet stack. 144px square portrait left, five stars and a mint Confirmed text pill (no icon) right, then name (26px), role (17px), a truncated bio, a handles list of 20px icons with 16px handles and grey count pills (12/600, radius 4px, the count always right of or aligned in its own column), and a 3-up stat strip (165x70 tiles, hairline dividers, 11px labels over 16px values). One soft colour in the whole card (the pill); everything else is white and grey.

## Not measured

- Creator card computed styles: impossible, it is a baked JPG. Every card size, radius, colour and font size is an eyeball estimate from a screenshot at 1440, tolerance about plus or minus 3px.
- Hero video (87s loop, 1920x1080): not scrubbed. Did not look for a second creator card inside it. Its panel is a separate product demo.
- Whether the carousel's 300ms opacity transition triggers anything (no trigger seen). The loop reset of the marquee was not observed.
- Drag behaviour (momentum, snap, wrap) was not exercised.
- Touch behaviour at 390: tested in desktop Chromium, not touch emulation. Swipe on the marquee was not tested.
- Menu open state and a hover screenshot pair: skipped as out of scope for a section donor. The only hover state in scope is the strip pause, which has no visual change, so there is no image pair.
- Photo grade: measured as no CSS filter or overlay; I did not measure the saturation of the image files themselves.
- Intermediate widths between 390 and 1440 were not checked.
- Licence of KitSansFont: treated as proprietary (custom), not verified.
