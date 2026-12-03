# Build progress: AIC Creator Platform

Resume point for a fresh session. Developer, 2026-12-02 to 03.

## Round 4 (checkpoint 3 final (a), 2026-12-03): status
DONE. The nine fixes in build/checkpoint-3-final-notes.md (a) are applied in ranked order, with copy from copy.md update 5. Details are in build/handover.md ("Latest round"); the critic report is build/critic-final-a/report.md.
- QA, all 39 pages at 1440 and 390 (build/qa-report.md): clean after the fixes and again after the critic fixes.
- One anchored critic round on the changed pages: 6.2, all FAIL against 9.6. Its craft fixes are applied, not re-judged.
- New machinery:
  - build.py partial slots, `{{> name key="value"}}` filling `{{@key|default}}`.
  - tables.py `cards=` (390 stacked cards), `photos=` (photo override), `photocls=` (crop class) and `thumbsizes=`.
  - global.js marks the first visible side-sheet row `is-first`.
- Port note: this round served on 8841. The Playwright MCP browser was locked by another process, so the critic worked from screenshots in build/critic-final-a/shots/ plus rea live checks.

### Next
1. Varun reviews. A good commit point.
2. Checkpoint 3 (b) items, after day 8. Also: the admin-brand Creators tab at 390, the Retinol photo, and the campaign list depth (handover).
3. On Varun's word only, re-export to his projects-folder copy and deploy the preview.

## Round 3 (rebrand plus checkpoint 3 (a), 2026-12-03): status
DONE. The details are in build/handover.md (what was built, decisions, open items), build/qa-report.md and build/critic-rebrand/report.md.

### What was done
- The rebrand on all 39 pages: design/rebrand-handover.md steps 1 to 10, and rebrand notes 1 to 5 and decisions 1 to 5.
- Checkpoint 3 (a) items 1 to 7, plus both follow-ups: Last 14 days opens on Settling, and the ManyChat rebalance came through the tables.
- Copy.md updates 3 and 4 wired. copytables.py and build.py were rerun.
- QA on all 39 pages at 1440 and 390 is clean.
- The rebrand note 4 screens are in build/rebrand-screens/.
- One anchored critic round at xhigh. The critic saw pixels. Whole site 6.5, all FAIL. Its fixable craft issues are fixed; they were not re-judged.

### Next
1. Varun or the Chief Officer reviews the round: build/handover.md, "What keeps it from 9.6" and the copy needed.
2. Checkpoint 3 (b) items, after day 8.
3. On Varun's word only, re-export to his projects-folder copy and deploy the preview.

### New machinery this round (for a fresh session)
- tools/tables.py options:
  - `sheet="1"` writes the row data and turns the name into a side sheet opener.
  - `join=` adds a photo and line from another copy.md table.
  - `unit=` and `arialabel=` (written `[Column]`) drive the 390 cards.
  - `linkbase=` with the `suffix` column type builds link strings.
  - `hash="1"` links each row to the page's hash views.
- Side sheet markup lives in src/partials/sheet-*.html. Every label is there; global.js only fills the slots (the Row side sheets block).
- src/partials/brand-crop.html and auth-creator-card.html are reused on request access, brand onboarding, sign in and apply.

## Round 2 (remaining pages, 2026-12-03): status
DONE. All 39 pages built, checkpoint 2c notes 1 to 7 done, QA clean (build/qa-report.md), five critic runs (four page groups plus the final xhigh pass with note 7), handover in build/handover.md. Next: checkpoint 3 (Chief Officer for Varun), then the day 8 preview, which is Varun's call.

### Critic rounds this round (scores in build/handover.md)
- Round 2, four groups in parallel (admin A, admin B, brand and creator, onboarding/access/public): 4.5 to 6.7, all FAIL, no copy tells; design tells: browser monospace on API keys and textareas, and the brand placements three-card trio (both fixed).
- Fixed after round 2: 390 sideways scroll on tables, admin search data, Retry ends back at Failed after a moment, Reveal/Hide, monospace, two-column field alignment, toast clear of the tab bar and sticky bars, November commission in the settling style, $0.00 never dotted, analytics settling rows and axis labels, placements trio to ranked rows, onboarding links follow the picks, errors clear on edit, brand creators search spans both pages, hover wash only on rows that open, statement total cents, reports spacing, readout rest line, admin creator links table width.
- Final pass (xhigh, note 7): index 6.7, brand overview 6.9, creator home 6.9, whole site 6.3; notes 1 to 6 confirmed done. Fixed after it: Home How it works November line, admin creators "Earned, November" and admin creator November row in the settling style, social row alignment, the creator estimate following her final run rate (no more cliff at Nov 19), the 14-day hint centred. Not re-judged.

### Open (for checkpoint 3)
See build/handover.md: borrowed layout and thin inner pages, dead-end rows, the in-window date range showing Final $0.00 (needs a copy line and a ruling), phone tables, copy gaps, copy.md conflicts 5 and 6.

### Checkpoint 2c notes (build/checkpoint-2c-notes.md)
1. Home 14-day bar cut to three: hero thread, For brands card, 14-day band. Removed from the hero browser window (its "$19,870 more is still settling" line stays), the hero phone card, How it works step 3, the 390 cascade purchase card and the 390 menu glimpse (same window). Their "Day 3 of 14" text stays.
2. Creator earnings tile rebuilt (src/partials/earn-tile.html): figure, Commission and Retainer split, settling line, a readout that rewrites on hover, focus or arrow keys, the chart with a crosshair, and the 14-day bar under the chart's settling region (bar segments drive the same readout), then legend and the PRD sentence. Daily commission stand-ins in global.js (Creator earnings block) are the brand series scaled to the tile's own totals. Reused on creator-links and creator-statements.
3. Home For brands: the placements crop's own "Sales by placement" title dropped (the card's heading names it); "Share" stays.
4. Home 14-day band: the caption row now uses the bar's 14 columns, so "Day 14" sits on segment 14 at 390 as at 1440. The scrub hint and its screen-reader line from the 2c copy update are in.
5. Creator home 1440: By placement sized to its content; the invite moved under it, pinned to the bottom, so both columns end on one line.
6. Top-bar panels, brand and creator (and admin): search, notifications, account, date range, from the 2c copy update. Esc, click outside, close button, focus returns. Phones get a sheet with a scrim. The date range redraws the brand overview (figure, tiles, chart, axis, placements and creators scaled, CSV); it shows only on the overview (copy.md: leave it out where it can't redraw). Under 1025 the overview's head range opens it.
7. Anchored critic round on the three homepage-round pages: in the final pass (below).

Also applied from the 2c copy update: chart readout split, "still settling" and "reported so far" wording, both copy-failure strings.
Applied from copy.md update 2 (stand-in data): change 1 (Imani's leaderboard figures), 3, 4, 6, 7, and change 5 (counter strip "Sales attributed $773,571", marked "recommended" by the copywriter so it matches the app; revert is one line in index.body.html if the Chief Officer prefers).

### Pages (39 in site/)
Public: index, request-access, apply, invite, terms, privacy, 404.
Access: sign-in, forgot-password, reset-password. Onboarding: onboarding-brand, onboarding-creator.
Admin: admin-overview, admin-brands, admin-brand, admin-creators, admin-creator, admin-applications, admin-campaigns, admin-links, admin-commissions, admin-statements, admin-statement, admin-reports, admin-analytics, admin-users, admin-sync, admin-settings.
Brand: brand-overview, brand-campaigns (list and Winter glow detail by #winter-glow), brand-creators (2 pages), brand-placements, brand-links, brand-reports, brand-settings.
Creator: creator-overview, creator-links, creator-statements, creator-profile.
Emails: the weekly and monthly report emails render inside "Send a test" on both Reports pages (src/partials/email-*.html).

### How the tables work (new this round)
tools/copytables.py lifts every table in content/copy.md into data/copy-tables.json word for word. tools/tables.py renders {{table}}, {{csv}} and {{bars}} includes from it, so table copy is never retyped. After any copy.md change: python tools/copytables.py, then python tools/build.py.

### Changes to the approved design and conventions (logged, smallest change that works)
- Pagers: page size 20 (copy.md update 2). Pages after the first need the backend, so Next is disabled except on brand creators, where rows 21 to 38 exist.
- Forms show their designed next state (Sent, Application received, You're in, onboarding steps) without an endpoint: this run is the clickable front end. Conventions say a form never reports success without an OK from the endpoint; before launch every form posts to the backend and only then moves on (README, before launch).
- Sign in routes by the email's domain (aic.example to admin, a brand domain to brand, mail.example to creator): a stand-in for "role routing is invisible".
- "Send a test" on Reports opens the report email previews (no send without a backend).
- Subscriptions: "Send a test event" left out until copy.md has its confirmation line (CLIENT COPY REQUIRED comment in place).
- Admin top bar has no date range: nothing on admin screens can redraw for a range (copy.md rule).
- Creator onboarding links (Spring reset, a new creator) use link suffixes _9_142, _9_144, _9_146 on the copy.md Spring reset ASIN and number: pattern-made stand-ins, to confirm with the copywriter.
- Meta descriptions copy.md does not give, written from the page's own copy: admin-brand, admin-creator, admin-statement (title too), reset-password, onboarding-brand, onboarding-creator. Flag for the copywriter.
- Applications: Waiting shows in brick from 5 days (a design call; copy.md set no threshold).

## Earlier round: homepage (checkpoint 2c), kept for history
index 6.5 then 6.8; brand overview 6.65; creator home 6.4 (390 only). All FAIL against 9.6, no tells.

## How to preview
From projects/essarnooristani/site: `python -m http.server <port>` (8841 this round; avoid 8765, 8794, 8797, 8811, 8823), then http://127.0.0.1:<port>/. Rebuild: `python tools/copytables.py` (after copy.md changes), `python tools/build.py`. Checks: `python tools/check.py`, `python tools/qa.py 8823 <pages>`.
