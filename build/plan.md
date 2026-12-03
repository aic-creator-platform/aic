# Build plan: AIC Creator Platform (essarnooristani)

Developer, 2026-12-02. Sources: design/design-spec.md, design/tokens.css, the prototype (index.html, brand-overview.html, creator-overview.html), content/copy.md, design/checkpoint-2b-notes.md (Chief Officer for Varun), brief.md (1a ruling 2: the homepage round is three pages).

## This round: the homepage round (checkpoint 2c)
1. index.html, public Home, 1440 and 390.
2. brand-overview.html, brand overview, 1440 first.
3. creator-overview.html, creator home, 390 first.

## Later rounds, in the client's priority order (brief, fix 2)
Brand: brand-campaigns, brand-creators, brand-placements, brand-links, brand-reports, brand-settings. Creator: creator-links, creator-statements, creator-profile. Admin: admin-overview and its 15 screens. Onboarding: onboarding-creator, onboarding-brand. Access: sign-in, forgot-password, reset-password. Public: invite, apply, request-access, terms, privacy, 404. Links to these pages from this round's chrome are expected to 404 until they are built (check.py lists them as pending, not broken).

## Page contracts

### index.html (public Home)
Sections in order: header and 390 menu sheet, hero (headline, subline, two buttons, the three-window panel with the 14-day thread rail), counter strip (fixed, docks), How attribution works (#how-it-works), For brands (#for-brands), Creators (#for-creators), the 14-day line, the request access band, the footer.
Done means:
- Copy word for word from copy.md "Page: Home", including the new headline and subline, the thread markers and the counter strip.
- Hero panel at 1440: browser at the back, creator card and phone in front, and one 14-segment thread rail across the lower band from under the creator card to the phone (2b note 2). Day 1 under the card, Day 3, Day 14 then Locked at the phone. At 390 the rail sits in the cascade between the creator card and the purchase window.
- No three icon cards in a row: How attribution works is a track of four real UI crops; For brands is two cards whose crops bleed off the edges (Ramp).
- Creators: Kit's proof strip with interlocking bites, 72px/s, pauses on hover, focus, off screen, reduced motion and with its own pause button.
- Grounds alternate (V): cream hero, white, cream, white, cream 14-day band, deep pine band, near-black footer over a stock photo at 20%.
- No eyebrows, no full stops in headlines, no em dashes, no section with no copy. Every image slot filled with stock (Unsplash).
- Header and menu as designed as the hero (bold-is-not-oversized): 64px quiet bar, 390 sheet with pinned buttons.

### brand-overview.html
Done means: copy from copy.md "Brand" (figure line per view, toasts, readouts, placement foot line, board headers and legend), the PRD 14-day sentence (2b note 1), a faint projected band and dashed projected line in Final and Settling views so recent days never read as a drop (2b note 3), the right edge uncropped at 1440 with and without a scrollbar, drawer at 390, every control keyboard reachable with a visible focus ring.

### creator-overview.html
Done means: copy from copy.md "Creator", the PRD sentence, the projected band on the earnings chart (2b note 3, the one that matters most), the middle ellipsis reads as one string with no gap in the Copy a link sheet (2b note 5), tab bar never covers content, every target 44px or more at 390, 1440 columns end on one line.

## Shared, before any page body
global.css (tokens pasted from design/tokens.css), global.js, the icon sprite, skip link, focus ring, public header and menu, app chrome (brand drawer, creator tab bar), footer, reduced-motion switch. One page source per page in src/pages, chrome in src/partials, tools/build.py assembles them.

## Asset changes this round
- Lena Morales: new stock portrait (creator-phone-call-cream.jpg); the old one showed the same woman as Priya Raman. Brand user's avatar: a third face (people/person-black-jacket.jpg).
- Footer photo: phone-tripod-filming.jpg (2400 x 1600).
- Brand stand-ins renamed after a real-brand check: Lumen Skin to Haverly Skin, Marlowe Baby to Pipwell Baby, Stillwater Tea to Briarleaf Tea, Northbound Gear to Cairnline Gear (copy.md updated).
