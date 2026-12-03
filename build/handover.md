# Handover: AIC Creator Platform front end (rebrand, checkpoint 3 and checkpoint 3 final (a), 2026-12-03)

## Latest round: checkpoint 3 final (a), nine fixes (build/checkpoint-3-final-notes.md)
All nine are done, in ranked order, with copy only from copy.md update 5.
1. **invite:** the photo is an 8:3 crop of the lid and capsules (object-position top; the blank label starts at 40.6% of the photo's height, below the 37.5% shown). Accept ends at y=870 at 1440x900.
2. **invite:** no blank label in frame (the same crop as fix 1).
3. **apply:** the side card's cap reads "Once you're approved" (copy.md update 5). The sign-in card keeps "Invite accepted". Partials now take slots: `{{> name key="value"}}` fills `{{@key|default}}` (tools/build.py).
4. **onboarding-brand:** the card heading reads "Your overview, once Amazon Ads is connected", in sentence case (`.m-heroWin__cap.-sentence`). Request access keeps "Overview".
5. **Phone tables:** new `cards=` option in tools/tables.py. At 390, admin-statements (October and November), brand-creators (both pages) and the three campaign Creators tabs stack as the campaign-list cards: name, money, status, with a chevron. The other figures stay in the row's side sheet.
6. **Portraits:** admin-creators (all three chips), admin-statements and admin-brand's Creators tab now use portraits. The sheets copy the row's portrait.
7. **Campaign list:** three cards across at 1025 and up, each led by its product photo (270px tall).
   - Holiday sets has a new photo: products/product-serum-gift-set.jpg (Pexels, Alesia Kozik), logged in site/docs/image-sources.md.
   - The table tool has a new `photos=` override; the copy.md table still lists the old photo.
   - Winter glow's card crops to the dropper top with object-view-box. That works in Chromium only; Firefox and Safari show the label.
8. **admin-settings white-label:** the product name wraps to two lines, then ends in an ellipsis.
9. **admin-creators Applied sheet:** "Social accounts" is the first row (from the row's own cell). The first visible row drops its top rule (`is-first`), so there is no double rule on any sheet variant.

Critic round on the changed pages: 6.2 weighted for the set, pages 5.9 to 6.6, all FAIL against 9.6. Varun would likely see 3 to 5. Report: build/critic-final-a/report.md.
- The Playwright MCP browser was locked by another process, so the critic judged 51 real-Chromium screenshots I captured (build/critic-final-a/shots/) plus live DOM and console checks through rea.
- Fixed after it (not re-judged):
  - Portrait and initials rows are offset no more. The site-wide fix is `picture > source { display: none }`.
  - The Winter glow crop.
  - Sort heads leave the tab order in card modes.
  - A tap chevron and a pressed state on the 390 cards.
  - Tab strips fade at the edge at 390.
  - The sheet close button moved to the content edge.
  - `autocomplete="username"` on brand onboarding.
- Open:
  - The admin-brand Creators tab still scrolls sideways at 390: it has no side sheet, and it wasn't in the (a5) list.
  - The Retinol photo's blank jar label and box.
  - The white-label text tile (rebrand decision 5).
  - The campaign list ends at about y=600 (needs a ruling).
  - The invite lid is flush with the card top.
  - The apply side card's width.
  - A 390 step indicator on brand onboarding (needs copy).
- Copywriter: an alt line for the Holiday sets photo on its detail view. It shows alt="" beside its product line for now, marked CLIENT COPY REQUIRED.


## Built this round
All 39 pages in site/ carry the rebrand and the checkpoint 3 (a) fixes. Copy comes only from content/copy.md (tables lifted word for word by tools/copytables.py).

### Rebrand (design/rebrand-handover.md, steps 1 to 10)
- Tokens from design/tokens.css: two scopes, `u-onNavy` and `u-onLight`. Pine is gone; a grep for the Pine values returns nothing.
- Montserrat (wordmark only) is self-hosted and preloaded.
- Favicons come from assets/brand/. Theme colour is #060A1F on public pages and #0A1033 on app pages.
- The logo mark plus a typeset "AIC" appear in:
  - the public header, the bare header and the footer;
  - every sidebar, which opens with the AIC lockup;
  - every app top bar.
- Workspace tiles: HS, IB and AB for the admin switcher. Their letters are logo navy on white (note 1).
- Navy grounds:
  - Home hero, creators band, request access band and footer;
  - every public single page, with its form or document on a white card;
  - sign in, forgot and reset, invite;
  - app sidebar and top bar.
- How it works, For brands and the 14-day band stay light.
- The one lockup moment is in the Home request access band, on --c-night, at 240px (note 2).
- Emails carry the lockup on a navy header row and end with "AIC Creator Platform, from AI Creator Accelerator".
- The white-label preview stays typeset; its defaults are now #0E1752 and #1093FF (note 3).
- Locked is a violet tint pill, not a solid fill. Form pills are tints. Data bars are navy. The chart fill is flat. The live dot has no halo.
- Statement rows that open end in a chevron.
- The header dark-state JS is removed.
- Note 4: the screens are in build/rebrand-screens/ (*-studio.png), at 1440 and 390:
  - Home creators, 14-day band, request access band, footer;
  - sign in, invite, request access, apply, terms, privacy, 404, forgot and reset;
  - the creator tab bar and the 390 menu sheet.
  - A scan of every page at both widths found no white-on-white text, including inside aria-hidden mocks.
- Note 5: the email lockup src is relative. **It needs an absolute URL on AIC's domain at deploy.** The domain was not guessed.

### Checkpoint 3 (a) fixes (build/checkpoint-3-notes.md, follow-ups included)
- **a1: brand overview date range.** Last 7 and Last 14 days open on Settling.
  - The figure line says "Nothing from Nov 26 to Dec 2 is final yet."
  - Every settling line names its own days.
  - The window bar shows the range's days ("Nov 26" for 7 days).
  - Tiles read "All still settling". The placement foot says "so far". The chart aria line follows.
  - Shares rank on settling sales.
  - Rows that are all settling show their amount once.
- **a2: brand campaigns.**
  - Every row has its product photo and product line, and opens its detail.
  - New #holiday-sets and #retinol-launch details, each with a figure toggle and Creators, Placements and Tracking links tabs. Holiday sets links page through 36. Retinol launch shows "Started Nov 17" in place of form, and a caption under its placements.
  - Rows stack as cards at 390.
  - The sidebar campaign links now land on real views.
- **a3: side sheets.**
  - Pages: admin creators (Active, Invited and Applied variants), admin statements (October and November), brand creators, and each campaign's Creators tab.
  - Each sheet shows only its row's own figures.
  - Links: Commission rules (the six creators with rules, opens with that creator picked), Statements and payouts, Review application, Tracking links (filtered), and the campaign.
  - Imani Brooks's rows that link to her pages keep linking.
  - Esc, the scrim and Close all close the sheet, and focus returns to the row.
- **a4: weekly email.** It reports Nov 10 to Nov 16, $12,848.91, as final, with the since-then line and the new placement rows. Top creator is Imani Brooks, $2,490.87. The brand notification is updated to match.
- **a5:** "Clicks, last 30 days" on the counter strip. "Choose at least one." on apply, creator onboarding step 3 and the creator profile placements.
- **a6:** wide tables fade at the right edge while there is more to scroll to.
- **a7:** apply at 1440 shows the sign-in creator card. Brand onboarding at 1280 and up shows the brand overview crop.

### Copy wired (copy.md updates 3 and 4)
- The Home meta description, the footer line and the email foot line with "AI Creator Accelerator", in only the places the copywriter set.
- Lockup alt "AI Creator Accelerator"; mark alt "".
- White-label fields.
- The two replaced meta descriptions (admin-statement, onboarding-brand).
- The ManyChat rebalance, through copytables.py and build.py.

## Critic (one anchored round, xhigh, Varun's 9.6 pass mark)
- **Browser:** the critic opened the pages in its browser and saw pixels.
- **Scores (all FAIL):**
  - Whole site 6.5 (last round 6.3).
  - index 6.6, brand overview 6.9, creator home 7.1, admin overview 6.7, admin creators 6.5, admin statements 6.3.
  - Brand campaigns list 5.7, campaign details 6.6.
  - Sign in 6.0, request access 6.6, apply 5.9, invite 6.3, terms 6.3, brand onboarding 5.9.
- On Varun's scale this probably reads about 3 to 5. Full report: build/critic-rebrand/report.md.
- **Rebrand checks passed:** no white-on-white text, logo never recoloured or animated, no UI glow or gradient, no copy tells, no console errors, focus visible, reduced motion respected.
- **Fixed after the round:**
  - The hero creator card sat under the counter strip.
  - The creator strip notches read as black boxes on navy; the portraits now have plain radius.
  - Numeric table heads were offset from their numbers.
  - Portrait and initials rows did not line up.
  - Short-range rows repeated their amounts.
  - KPI labels were truncated at 390.
  - The email lockup ground.
  - Sign in alignment (1440) and card height (390).
  - Apply card width.
  - These fixes were checked by me, not re-judged.

## What keeps it from 9.6 (open, needs a ruling or a redesign)
1. The public site reads as generic navy fintech, and the logo is a 34px tile. The critic's suggestion is to make the 14-day bar the hero's signature object; it goes with Varun's How it works merge (b1).
2. The campaign cards fill only the top two thirds of 1440, and the Retinol photo shows a blank label and box (critic-final-a).
3. Phone tables: admin creators (kept by ruling) and the admin-brand Creators tab still scroll sideways at 390.
4. Invite: fixed (final a1, a2); the lid sits flush with the card top.
5. The lockup has a faint box under a brightness boost: the file's ground sits 1 to 2 levels off --c-night. It needs a transparent lockup from the client (question 23).
6. **Copy:** the apply chip and onboarding heading are done (copy.md update 5). Still needed: an alt line for the Holiday sets photo and a "Step 1 of 3" style line for brand onboarding at 390.
7. ".example" email domains read as test data to anyone who knows them. They are stand-ins from copy.md, on the swap list.

## Decisions I made (smallest change, logged)
- **Navy page grounds:** set on the page wrapper (`t-home u-onNavy` and the others), not on `<body>`, per conventions (WordPress owns body). The body follows through `body:has(...)` so overscroll stays navy.
- **Header:** opacity raised from .82 to .94, because at .82 it read slate grey over the cream bands.
- **Footer:** the photo is dimmed to .12. The footer shows the small mark and "AIC" only (note 2).
- **Bare top bar:** navy on onboarding too. The onboarding body stays white.
- **Admin sync failure text:** white on navy (crimson was 2.8:1). The Failed pill and the red dot carry the state.
- **White-label:** the preview tile is typeset (decision 5). The Logo field shows the mark and "aic-mark-512.png" (copy.md).
- **Discord preview avatar:** the mark image.
- **check.py:** density srcsets (1x, 2x, 3x) no longer need `sizes`.
- **Statement sheets:** Imani's November statements row opens a sheet of her own figures, because she has no November page.

## Flag for the client
- Logo: a transparent PNG or SVG and the wordmark font name (question 23).
- How the two names are used (question 24).
- Campaign products (question 22).
- Contact email, legal text, real figures and creator photos: all on the swap list (site/README.md).

## How to preview
- From projects/essarnooristani/site, run `python -m http.server 8841` (any free port) and open http://127.0.0.1:8841/.
- Sign in routes by email domain: talia@aic.example (admin), nathan@haverlyskin.example (brand), imani.brooks@mail.example (creator). Any password works.
- Rebuild: `python tools/copytables.py`, then `python tools/build.py`.
- Check: `python tools/check.py` and `python tools/qa.py 8823 <pages>`.
- Not done: re-export to Varun's projects-folder copy. It waits for his word.
