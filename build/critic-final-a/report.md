# Critic: checkpoint 3 final (a), changed pages (2026-12-03)

Agent: critic (critique skill), effort not set. Anchored to Varun's 9.6 pass mark, the last whole-site round (6.5) and the critic-runs-soft rule (Varun scores 1.5 to 3.5 below the critic).

How it saw the pages:
- The Playwright MCP browser was locked by another process ("Browser is already in use ... use --isolated"). A first critic run stopped there without scoring.
- For the second run, the developer captured 51 real-Chromium screenshots at 1440x900 and 390x844 (shots/ in this folder: scrollbar hidden, scrolled through first, mouse parked). The critic opened every one.
- It drove the live site at http://127.0.0.1:8841/ in headless Chromium through the rea tools, for the DOM, accessibility tree, console and click tests.
- It could not view rea's own images, so hover, focus order and motion went unjudged (section "Not checked").

## Scores (all FAIL)
| Page | Design | Orig. | Craft | Func. | Weighted | What keeps it from 9.6 |
|---|---|---|---|---|---|---|
| invite | 6.5 | 5.5 | 7.5 | 9 | 6.6 | Generic centred white card on navy; tight lid crop |
| apply | 6 | 5 | 7.5 | 8.5 | 6.2 | Side card floats in a half-empty column; 14px step inside it |
| onboarding-brand | 6 | 5 | 7.5 | 8.5 | 6.2 | Three-column form with an empty lower half; 390 steps read as tags |
| brand-campaigns list | 6.5 | 5 (tell) | 7 | 8 | 6.2 | Blank-label mockup bottle leads; lower third empty |
| Campaign Creators tabs (x3) | 6.5 | 6 | 6.5 | 8.5 | 6.5 | Avatar stagger; mixed portraits and initials; no tap cue at 390 |
| admin-statements | 6.5 | 5.5 | 6.5 | 8.5 | 6.4 | Zig-zag name column |
| brand-creators | 6.5 | 6 | 6.5 | 8.5 | 6.5 | Avatar stagger; no tap cue; hidden sort buttons |
| admin-creators | 6.5 | 5.5 | 6 | 8.5 | 6.3 | Avatar stagger; the kept 390 fade cuts names |
| admin-brand, Creators tab | 6 | 5.5 | 5.5 | 8 | 5.9 | Not stacked at 390; tab strip cut |
| admin-settings, white-label | 6 | 5 (tell) | 7.5 | 8 | 6.2 | Preview shows an "AIC" text tile, not the mark |
| **Changed set** | **6.5** | **5** | **6.5** | **8.5** | **6.2** | Varun would likely give about 3 to 5 |

All eight (a) changes hold. No copy tells, no invented copy (new strings trace to copy.md update 5), no console errors.

## Issues and what the developer did
Tags: (i) fixable now; (ii) needs copy, assets or a ruling.

1. (i) Portrait rows sat 10px right of initials rows on every changed table. Done. The cause was site-wide: with `picture { display: contents }`, each `<source>` took a flex gap slot. `picture > source { display: none }` in the reset fixes it everywhere; the rows now measure 337 and 337.
2. (i) The Winter glow card led with a blank-label bottle. Done at 1025 and up: `object-view-box` shows only the top 48% of the source (dropper and shoulder), scaled about .94, so nothing is upscaled. Browsers without object-view-box (Firefox, Safari) still show the label.
   - Retinol's blank box and jar label: open (ii). The set has no other Retinol photo.
3. (i) admin-brand Creators tab at 390 is still a sideways table. Open: the table has no side sheet, so stacking it would hide its figures, and it was not in the (a5) list. It should be decided with admin creators' fade, a (b) item.
   - Done: tab strips at 390 now fade at the right edge, so "Amazon connection" reads as more to scroll.
4. (i) Nothing showed that a 390 card opens. Done: a chevron on the name row, and a pressed state.
5. (i) Hidden sort buttons stayed in the tab order. Done: in card modes the header row is display: none, at 390 for every card table and at 1025 and up for the campaign list.
6. (ii) White-label preview shows a text tile. Not changed: rebrand decision 5 set it as typeset on purpose (it previews a swappable brand). Needs a ruling to reverse.
7. (ii) Campaign cards end about y=600 at 1440. Needs a design ruling; the critic suggests each campaign's 14-day bar under its figures.
8. (i) Apply side card width and a 14px internal step. Open. The caps chip follows copy.md ("same caps slot").
9. (i) onboarding-brand. Done: `autocomplete="username"` on the read-only email (the password already had new-password).
   - Open: a 390 step indicator (needs copy, "Step 1 of 3" is not in copy.md) and the 72 vs 64 edge.
10. (i) Invite: the lid is flush with the card top. Open: the source photo has no headroom above the lid, and moving the crop down brings the blank label back.

Lower items:
- Done: the side sheet close button moved in to the content edge.
- Open: "Locked 139" chip wraps alone at 390.
- (ii) Mixed portraits and initials (b4).
- (ii) Retinol Form repeats "Started Nov 17" (copy.md).
- (ii) The admin creators fade (kept by ruling).
- (ii) Lockup square (ruled).
- (ii) The palm leaf in the Holiday sets photo reads as summer.

## Not checked by the critic
- Hover states, keyboard focus order, motion and reduced motion.
- Real touch, DPR 2, and onboarding-brand at 1280.
- Page 2 of the tables, and the Placements and Tracking links tabs at 390.
- The developer's QA covers focus rings, reduced motion and console errors on all 39 pages (build/qa-report.md).
