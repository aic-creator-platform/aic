# QA report: checkpoint 3 final (a) round (2026-12-03)

Run on all 39 pages at 1440x900 and 390x844 with `python tools/qa.py 8841 <pages>`. Raw output: build/qa/qa-run.txt (after the nine fixes) and build/qa/qa-run-2.txt (after the critic fixes, including the site-wide `picture > source` reset). qa.py reads a bare "404" as a port, so the 404 page ran separately as `./404`; it was clean.

- **check.py:** 39 pages, 0 failures. The only note is that SITE_URL is empty.
- **Both runs, every page, both widths:**
  - No horizontal overflow, no console errors, no failed requests.
  - No image shown larger than its pixels: the gift set original is 1033px; the Winter glow view-box crop scales by .94.
  - No reveal left hidden and no text under 4.5:1. The skip link comes first, and reduced motion is clean.
- **Tab walk:** the focus-ring counts are the same as last round's classes:
  - text fields, whose focus is a box-shadow;
  - card links, which draw the ring on the card (::after). These are now the 390 cards on admin-statements, brand-creators and the campaign Creators tabs, and the 1440 campaign cards.
  - Checked by eye: the ring shows on a focused 390 card and on a 1440 campaign card. The 1440 ring is drawn inside the edge, because the card clips its photo.
- **Interactions** (scripted, 1440 and 390, no console errors):
  - Every Applied sheet opens with "Social accounts" first and no double rule.
  - Active and statement sheets carry the row's portrait.
  - The white-label name wraps.
  - Invite Accept ends at y=870 at 1440x900.
- **Copy:** every new string is from copy.md update 5. No em dashes or AI attribution in shipped files.
- **Not verified:** real phones and touch, Safari and Firefox (the Winter glow crop needs object-view-box, Chromium only), screen readers, and the 768 and 1024 widths.

---

# QA report: rebrand and checkpoint 3 round (2026-12-03)

Tools:
- `python tools/check.py` (static).
- `python tools/qa.py 8823 <all 39 pages>`: browser, 1440x900 and 390x844, scrollbar hidden, scroll-through first, mouse parked.
- A scratch contrast sweep that also reads aria-hidden mocks.
- Scratch interaction tests: date range, campaign views, side sheets, the ?creator= hand-offs.

Raw output: build/qa/run-all.txt, build/qa/*.png.

## Result
- **check.py:** 39 pages, 0 failures. The only note is that SITE_URL is empty.
- **qa.py on every page at both widths:**
  - No horizontal overflow, no console errors, no failed requests.
  - No image shown larger than its pixels, no reveal left hidden.
  - No text under 4.5:1, skip link first, reduced motion clean.
  - Rerun on the pages touched after the critic: same result.
- **Tab walk:** every stop shows a ring, except:
  - Text fields, whose focus is a 2px inset (box-shadow).
  - The campaign cards at 390, which draw the ring on the card (::after).
  - qa.py reads only outline, so it lists both; they are visibly focused.
- **Contrast in navy scopes, including aria-hidden mocks:**
  - Two failures found and fixed: the admin "Sync failed" text (2.8:1 on navy, now white) and the request access banner (now on a light scope).
  - No white-on-white anywhere.
- **Pine grep** (the rebrand handover's list of values): returns nothing.
- **Copy tells:** no em dashes, no AI attribution, no placeholder text (check.py, and the critic's scan of all 39 pages).
- **Interactions** (1440 and 390, no console errors):
  - Last 7 and 14 days open on Settling, and the lines follow the range.
  - Holiday sets links page 2 reads "21 to 36 of 36".
  - Every sheet variant fills from its row; Esc returns focus.
  - ?creator= picks the commission rules creator, or filters tracking links, with the empty line when page 1 has none.
- **Lockup:** the request access band ground and the lockup edge differ by 1 to 2 levels (sampled). This is not visible at normal brightness. It shows only with a 6x boost.

## Not verified
- Real phones and touch (390 is desktop Chromium).
- Safari and Firefox, screen readers, and the 768 and 1024 widths.
- Form behaviour against a backend (there is none).

## Round 4 rerun (Studio Lead, 2026-12-03, after the checkpoint 3 final (a) fixes and critic fixes)
- The developer's session ended before its rerun wrote output, so the Studio Lead reran `python tools/qa.py 8851 <all pages> --serve` (raw: build/qa/qa-run-2.txt) and `python tools/qa.py 8852 ./404 --serve`.
- All 39 pages at 1440 and 390: no horizontal overflow, no console errors, no failed requests, no upscaled images, no hidden reveals, no text under 4.5:1. noRing counts are the known text-field and card focus styles noted above.
- Tool note: qa.py reads any all-digit argument as the port, so "404" is skipped unless passed as "./404".
