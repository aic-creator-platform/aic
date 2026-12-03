# Rebrand handover: AIC Creator Platform, from the client's logo
Art Director, 2026-12-03. Source: assets/logo.jpeg (untouched) and Varun's ruling in brief.md, "Varun's answers, 2026-12-03".
Files changed: design/tokens.css (rewritten), design/design-spec.md (dated rebrand note, section 3 palette and type, new 3b logo usage, components, anti-slop, conflict 6), prototype/ (index.html, brand-overview.html, creator-overview.html, assets/global.css, assets/global.js), new site/assets/brand/ (logo web files only; nothing else in site/ was touched).
Screens for the Chief Officer: design/rebrand-screens/ (home hero 1440 and 390, brand overview 1440 top and board, creator overview 390), served at http://localhost:8811/ while the preview runs.

## 1. What changed
- **Palette from the logo.** Sampled with Pillow: ground #03081B to #0F1E59, core #1093FF, cyan #20B6F3 to #62E7F6, periwinkle #5079E3, violet #6758EF, white. Pine is retired. Every text, line and focus pairing was measured (ratios are in tokens.css next to each value). Body text is 6.0:1 or better everywhere, and input borders rise to 3:1 (they were 1.4:1).
- **Light or dark: I kept your default.** Public pages are navy, on a ground matched to the logo file's own ground (#060A1F), so the full lockup can sit there without a visible box. Dashboards stay light for the money tables, with navy chrome (sidebar and top bar).
  - Why: the logo only exists on navy, and V's Acrylic Pros palette (navy, near-black, one blue accent, white, cream) is almost the same family. Dense tables with tinted status pills read best on white.
  - The creator bottom tab bar stays white (the 2a ruling: white, hairline, no glass). The top bar carries the navy.
- **Two colour scopes, one set of names.** `.u-onNavy` and `.u-onLight` redefine the same tokens. A component never chooses colours itself; the scope class on an ancestor decides. Each scope also sets `color: var(--c-text)`, because custom properties resolve where they are declared.
- **Logo.** The real mark, cropped square from the JPEG with its own navy ground, replaces the typeset "AIC" tile. Next to it, "AIC" is typeset in Montserrat 700 with .08em tracking.
  - Montserrat (OFL 1.1, no Reserved Font Name; licence read and kept at prototype/assets/fonts/OFL-montserrat.txt) is a visual match to the logo's letters (A, C, R, O, T). It is not a confirmed font name.
  - Host Grotesk stays for all UI and figures. It does not clash, because the wide caps live only in the logo and the wordmark.
- **States.** Final green (a status only), Settling amber, Locked violet tint with the lock glyph (it was a solid pine fill, which looked like a primary button), Adjustment brick, Failed crimson. All are tint plus ink, no solid fills. The form pills are tints now too.
- **Glow and gradients belong to the logo only.** No UI glow, glowing border or gradient fill. The chart's area fill is now flat (it was a 16% to 2% fade), and the live dot lost its halo ring.
- **Restraint.** Blue is used for: the one call to action on navy, the chart line, the window bar and links. Placement bars and the top-4 tier bar moved from accent green to navy. Violet appears only in the Locked pill.

## 2. Token map, old to new
Every token name the site used is kept, so most changes are value swaps. NEW tokens are listed after the table. Rows marked "meaning changed" need the rule edits in section 5.

| Token | Old (Pine) | New | Notes |
|---|---|---|---|
| --ink | 92 108 100 | 70 84 130 (light), 150 168 230 (navy) | |
| --c-text | #101A15 | #0B1233 / navy scope #FFFFFF | |
| --c-text-2 | #3B4741 | #383F5E / #C3CAE6 | |
| --c-text-3 | #5A6660 | #596080 / #9AA4D0 | Also the settling ink |
| --c-white | #FFFFFF | #FFFFFF | Never scoped |
| --c-cream | #F5F3EC | #F6F5F1 | Light bands, document view; no longer the Home ground |
| --c-panel | #EDEAE1 | #ECEEF5 | Light dot panel (auth, light bands); the Home hero panel uses --c-night-2 |
| --c-side | #F9F8F4 | #F5F6FA | Meaning changed: light tint surface only; the sidebar uses --c-chrome |
| --c-dark | #0C1F16 | #03081B | Footer, toast, checklist card |
| --c-deep | #14432F | #0E1752 / navy scope #1093FF | Meaning changed: CTA colour per scope; no longer Locked |
| --c-deep-hover | #0E3423 | #0A1040 / #3AA5FF | |
| --c-accent | #4CC38A | #1093FF | Fill only; never white text on it (3.2:1) |
| --c-accent-ink | #1C7550 | #0B63CE / #5CC8F0 | |
| --c-focus | #1C7550 | #0B63CE / #5CC8F0 | |
| --c-focus-dark | #4CC38A | #5CC8F0 | |
| --c-money | #15704A | #12704A / #5BD39A | |
| --c-final / -tint | #1E6243 / #E3F1E8 | #17663F / #E2F2E8 | |
| --c-settle / -tint | #7A520A / #FBEFD6 | unchanged | |
| --c-settle-line | #A26E12 | #A26E12 / #E0A94A | |
| --c-adjust, --c-fail and their tints | | unchanged | |
| --c-form-up / flat / down | #1E7A50 / #6B7671 / #A33A22 | #1E7A50 / #646B85 / #A33A22 | Now used as glyph ink on tints (section 5) |
| --c-on-dark-2 | white .74 | unchanged | |
| --c-field | ink .22 | ink .62 (3.1:1) / white .4 | |
| --c-line, -line-soft, --c-wash, --c-fill, --c-fill-hover | ink alphas | same alphas | Re-declared in every scope |
| --sh-float, --sh-pop | rgb(16 26 21) shadows | rgb(var(--shade)) | |
| --f-sans, type, space, radii, motion | | unchanged | --t-h2 and --t-line14 are now listed in tokens.css |

NEW tokens:
- Colour: --shade, --window, --c-on-deep, --c-night, --c-night-2, --c-chrome, --c-cyan, --c-violet, --c-locked, --c-locked-tint
- Wordmark: --f-wordmark, --w-wordmark, --track-wordmark
- Logo sizes: --mark-sm, --mark-md

Retired from use (keep the classes only if something else needs them): the solid `.a-status.-locked` fill and the `.a-wordmark.-tile` letters.

## 3. Critic (one anchored round, against Varun's 9.6 pass mark and the critic-runs-soft rule)

| Screen | Design | Originality | Craft | Function | Weighted | Verdict |
|---|---|---|---|---|---|---|
| index.html, 1440 and 390 | 6.5 | 6 | 7.5 (provisional) | 8.5 | 6.7 | FAIL |
| brand-overview.html, 1440 | 6.5 | 6 | 7 (provisional) | 9 | 6.7 | FAIL |
| creator-overview.html, 390 | 7 | 6 | 7.5 (provisional) | 9 | 7.0 | FAIL |

On Varun's scale these probably read 1.5 to 3.5 lower. Pine scored 6.7, 6.9 and 6.9 in the last whole-site pass, so the rebrand is level with it, not a step up.

- **Limitation, plainly:** the shared Playwright browser was locked by another session for the critic's whole run. It verified interactions, the console and accessibility trees in a headless browser, read all the source, but saw no pixels. Its craft scores are provisional.
- I captured and checked every screen myself with a separate headless Chromium, at 1440 and 390, before and after the fixes (design/rebrand-screens/). I found no overlaps and no unreadable text. One bug was mine and is fixed: text inside the white hero windows inherited white from the navy page.
- **Rebrand rules:** palette from the logo PASS; no glows or gradient fills PASS (the live-dot halo was its marginal case, now removed); states distinct PASS; type and AA PASS. The logo rule failed on the brand overview at 1440 (no "AIC" wordmark, and the mark sat next to "Lumen Skin" as if it were her logo). Fixed.
- **Fixed after the round:**
  1. Sidebar now opens with the AIC lockup (mark tile, Montserrat "AIC", "Creator Platform"). The client workspace sits below it with its own initials tile (LS, IB).
  2. Page title spacing under the navy top bar: from 8px to 32px.
  3. srcset 1x/2x/3x on every mark tile (it was soft on 3x phones).
  4. Form pills: tints, not solid green squares.
  5. Statement rows end in a chevron, so a status pill never sits where a button would.
  6. Live dot: halo removed.
  7. Counter strip docks under the panel below 1025px, instead of a fixed 88px bar over the phone's first screen.
- **Left open (the critic's top issue):** "the brand is colour only; the logo never reads". The mark appears only at 24 to 34px, so a swap of the tile would suit any navy fintech product. Originality is stuck at 6 on all three screens. The critic suggested node-and-line connectors in the mark's language. I did not build them, because they edge towards redrawing the symbol (decision 1).
- **Also open:**
  - The hero's focal point: in my screenshots the headline leads, but the white browser window is the brightest mass on the navy page.
  - The Montserrat preload is unused at 1440 on the brand overview. It is now used by the sidebar lockup, so this is probably resolved, but I have not checked the console for it.

## 4. Decisions for Varun
1. **The logo moment.** Allowed by the spec: the full lockup once on the public site (request access band or footer), in place of V's faint giant glyph. Not taken: a UI motif built from the mark's lines and nodes (the critic's suggestion for originality). Do you want that motif, or keep the mark as an image only?
2. **Creator tab bar** stays white under a navy top bar (the 2a ruling), or goes navy so the phone chrome matches?
3. **Montserrat for "AIC".** It is a visual match only. If the client names the real wordmark font, it replaces Montserrat in one token (--f-wordmark).
4. **Public single pages** (sign-in, request access, apply, invite, Terms, Privacy). My default for the developer: navy page ground with the form or document on a white `.u-onLight` card. Or keep them cream?
5. **White-label.** The admin settings white-label preview still shows a typeset tile on the --wl-main colour. I kept it, because it shows a swappable brand, not AIC's. Confirm.

Swap list additions: a transparent PNG or SVG of the logo, the mark on its own, and the wordmark's font name (client question).

## 5. Developer: apply the rebrand to all 39 pages in site/
Work in site/src and site/assets, then run `python tools/build.py`, `python tools/check.py` and `python tools/qa.py`, as in the build. Never edit the generated root HTML by hand. The prototype is the worked example: diff prototype/assets/global.css against its last committed version to see every rule edit.

1. **Fonts.**
   - Copy prototype/assets/fonts/montserrat-latin-wght.woff2 and OFL-montserrat.txt to site/assets/fonts/.
   - Add the Montserrat @font-face from the prototype's global.css after the Host Grotesk ones.
   - In src/partials/head.html, preload it beside Host Grotesk.
2. **Tokens.** Replace the :root block in site/assets/global.css (lines 25 to 127) with the whole of design/tokens.css, minus its opening comment: four blocks (light scope, navy scope, ink-derived, scope-free). Then add this after `.u-hide`:
   ```css
   .u-onLight, .u-onNavy { color: var(--c-text); }
   ```
3. **Favicon and theme colour.**
   - In head.html, replace the favicon.svg link with three links: favicon.ico (sizes 48x48), favicon-32.png (image/png, 32x32) and apple-touch-icon.png, all from assets/brand/. Delete assets/icons/favicon.svg.
   - In tools/build.py, set the theme default to #0A1033 for app pages and #060A1F for public pages (page meta `theme`).
4. **Logo markup.** Replace in all 11 files that use `a-wordmark`: header-public, header-bare, chrome-admin, chrome-brand, chrome-creator, top-admin, top-brand, top-creator, email-weekly, email-monthly, and index.body (2 uses).
   - Header and top bars:
     ```html
     <img class="a-wordmark__mark" src="assets/brand/aic-mark-64.webp" srcset="assets/brand/aic-mark-64.webp 1x, assets/brand/aic-mark-128.webp 2x, assets/brand/aic-mark-256.webp 3x" width="64" height="64" alt="" decoding="async"><span class="a-wordmark__name">AIC</span>
     ```
     Keep `<span class="a-wordmark__sub">Creator Platform</span>` where it exists. In the app top bars, add `<span class="sr-only"> Creator Platform</span>`.
   - Sidebars (chrome-*):
     - Put the `o-appSide__brand` lockup first, exactly as in prototype/brand-overview.html.
     - Then replace the AIC tile in `m-workspace` with `<span class="m-workspace__tile" aria-hidden="true">XX</span>`, where XX is the initials of the workspace: the brand name for brand pages, the creator's name for creator pages, and the selected brand in the admin switcher.
   - Emails: use assets/brand/aic-lockup-320.webp, with aic-lockup-600.png as the fallback for clients that lack WebP. Put it on a --c-dark header row. When deployed, the src must be an absolute URL (flag it, don't guess a domain).
   - Leave the admin-settings white-label preview tiles typeset (decision 5).
   - Delete the `.a-wordmark.-tile` rules. Copy the `.a-wordmark`, `.a-wordmark__mark`, `.a-mark`, `.a-wordmark__name`, `.a-wordmark__sub`, `.o-appSide__brand` and `.m-workspace` / `.m-workspace__tile` rules from the prototype.
5. **Scope classes.**
   - Add `u-onNavy` to: the app sidebar `<aside class="o-appSide">` in chrome-*, the app top bar `<header class="o-appTop">` in top-*, the public `<body>` of index, and the public header and menu sheet (`.o-siteHeader`, `.m-menuSheet`) on every public page.
   - On index, also add it to the creators section, the request access band and the footer, and to `.m-heroBrowser__bar`, `.m-heroBrowser__side` and `.m-heroPhone__top` inside mocks.
   - Add `u-onLight` to every white window or card that sits on navy: `.m-heroWin` (6 on index), how-it-works crops, brand cards on navy, auth cards, and every dialog, sheet and popover opened from the navy top bar (search, notifications, account, date range).
   - Remove the `.o-siteHeader.is-onDark` variant and its JS toggle: the header is always navy now.
6. **Rule edits in global.css.** Use the selectors below. The values are in the prototype.
   - **Text on CTA fills:** `color: var(--c-white)` becomes `var(--c-on-deep)` on `.a-skip`, `.a-button.-primary`, `.a-button.is-done`, `.a-chip[aria-pressed="true"]`, `.a-seg__btn[aria-pressed="true"]` and `.m-heroCopy`, and on every other rule that sets white text on `--c-deep` (grep `--c-deep` together with `--c-white`).
   - **`.a-button.-onDark`, `.o-siteHeader.is-onDark .o-siteHeader__cta`, `.m-bulk .a-button.-onDark` and `.m-checklist__item.is-done .m-checklist__tile`:** the fg `var(--c-deep)` becomes `var(--c-night)`.
   - **`.a-button.-ghost:hover`:** background becomes `var(--c-fill)`.
   - **`.a-status.-locked`:** `background: var(--c-locked-tint); color: var(--c-locked)`. Grep `-locked` for any other solid Locked fills (statement headers, tables, admin statement).
   - **Form pills `.a-form__pill`:**
     - base: `background: var(--c-fill); color: var(--c-form-flat)`
     - `.-up`: `background: var(--c-final-tint); color: var(--c-form-up)`
     - `.-down`: `background: var(--c-adjust-tint); color: var(--c-form-down)`
     - `:last-child::after`: `background: currentColor`
   - **Window bar:** every `rgb(20 67 47 / x)` becomes `rgb(var(--window) / x)`. This covers `.m-window14__day`, `.is-empty`, `.is-loading` and `.o-homeLine__bar .is-current`. Rings that used `--c-deep` use `--c-accent-ink`.
   - **Hardcoded Pine literals:** replace every remaining one.
     - `rgb(16 26 21 / x)` becomes `rgb(var(--shade) / x)`; scrims and backdrops use `rgb(3 8 27 / .45 to .5)`.
     - `rgb(28 117 80 / x)` and `rgb(76 195 138 / x)` become `rgb(11 99 206 / x)` on light, or `rgb(var(--window) / x)` on navy.
     - `rgb(12 31 22 / .86)` becomes `rgb(6 10 31 / .86)`.
     - `rgb(245 243 236 / .84)` (the header) becomes `rgb(6 10 31 / .82)`.
     - `#6BD3A0` becomes `#5BD39A`.
     - `#14432F` and `#4CC38A` in the white-label preview stay as `--wl-*` defaults only if decision 5 keeps them; otherwise change them to `#0E1752` and `#1093FF`.
     - Check with `grep -nE "20 67 47|16 26 21|28 117 80|76 195 138|245 243 236|12 31 22|14432F|4CC38A|1C7550|6BD3A0" site/assets/global.css site/assets/global.js site/src -r`; it must return nothing, except decision 5.
   - **Grounds:**
     - `.t-home` becomes `var(--c-night)`.
     - `.o-appSide`, `.m-heroBrowser__bar` and `.m-heroBrowser__side` use `var(--c-chrome)`; `.o-appTop` uses `var(--c-chrome)` at all widths.
     - `.m-heroPanel` uses `var(--c-night-2)` with the dot field at ink .2.
     - `.m-heroPhone` border uses `var(--c-chrome)`, and `.m-heroPhone__top` gets a chrome background.
     - The counter strip uses `var(--c-night-2)`.
     - The menu sheet uses `var(--c-night)`.
     - Brand cards on Home: `var(--c-night-2)` if their band turns navy, `var(--c-panel)` if it stays cream.
     - `--c-side` stays on the light tint surfaces: table heads, read-only inputs, quotes, email frame, roles cards, creator card social rows.
   - **Sidebar active row:** `.m-sideNav__link[aria-current="page"]` uses `var(--c-fill-hover)`.
   - **Data colours:** `.m-placements__bar::after`, the tier bar and its legend key use `var(--c-deep)`; the chart line stays `--c-accent-ink`.
   - **`.a-live`:** remove the box-shadow halo. Do the same for any `::before` cap dots with `rgb(20 67 47 / .9)` rings: use `0 0 0 2px var(--c-deep)`.
   - **Spacing:** from 1025px up, `.o-appCol` gets `padding-top: 3.2rem`.
   - **Counter strip below 1025px:** add `@media (max-width: 1024px) { .js .o-counterStrip { position: relative; } }`.
   - **Statement rows** that are links (creator statements, admin statements, creator overview) end in an `i-chev-right` glyph (`.m-statements__chev`).
7. **global.js.**
   - Chart gradient stops: `stop-color="#1C7550"` becomes `style="stop-color:var(--c-accent-ink)"`, at one flat opacity (.08 final, .04 settling).
   - Remove any JS that sets header `is-onDark`.
   - Grep for other hex colours (the Discord preview colours `#232428`, `#2B2D31`, `#DBDEE1` are Discord's own; keep them).
8. **Public page grounds (decision 4 default).** Sign-in, forgot, reset, request access, apply, invite, Terms and Privacy:
   - `<body class="t-public u-onNavy">` with `.t-public { background: var(--c-night); }`.
   - The form, invite card or reading column sits on a white `u-onLight` card with `--r-lg`.
   - The auth panel uses `--c-night-2` with `u-onLight` windows.
   - `.t-docView` (statements as documents, in the app) stays cream.
9. **Home below the hero (V's alternating bands).**
   - How it works, For brands and the 14-day line stay light bands (cream), with every rule that read "cream" kept.
   - The creators section, request access band and footer are navy.
   - The request access band shows the full lockup (`aic-lockup-600.webp`, width 240px, on `--c-night`) in place of the faint typeset AIC glyph (spec 3b).
10. **QA.**
    - Run qa.py at 1440 and 390 on all 39 pages.
    - Grep for white-on-white: any `.m-tile`, `.m-heroWin` or dialog inside a `u-onNavy` ancestor without `u-onLight`.
    - Tab through one page of each role, to check that focus is visible on navy (cyan) and on light (blue).
    - Re-export to Varun's projects-folder copy only when he asks.

## 6. Not checked or guessed
- The wordmark font is a guess (Montserrat, by eye). The logo has no vector or transparent version, so the mark tile always shows its own navy square. That is invisible on navy, but visible as a tile on white, as intended.
- Not tested: Safari, Firefox, real iOS and Android, and 768 and 1024 widths.
- The critic saw no pixels (section 3). I checked the screens myself, but only at 1440 and 390, and only at rest plus the load sequence end state. I did not capture hover or focus pairs.
- The Montserrat licence was read from the copy in google/fonts (OFL 1.1, copyright 2024 The Montserrat.Git Project Authors). The woff2 came from Google Fonts' latin subset, weights 500 to 700.
- Contrast ratios were computed with a script from token values, not sampled from rendered pixels. Alpha-based hairlines (1.2 to 1.6:1) are decorative separators, as before, and do not carry meaning.
