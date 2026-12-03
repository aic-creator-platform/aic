# Critic, whole site after the rebrand and checkpoint 3 (a) (2026-12-03)

Agent: critic, xhigh effort, anchored to Varun's 9.6 pass mark and the critic-runs-soft rule (1.5 to 3.5 points above Varun).
Browser: opened pages and saw pixels (Playwright MCP, http://127.0.0.1:8823/, 1440x900 and 390x844). Evidence screenshots: .playwright-mcp/critic-*.png in the repo root.

## Scores (all FAIL)
| Page | Design | Originality | Craft | Function | Weighted |
|---|---|---|---|---|---|
| index | 6.5 | 6 | 7 | 8.5 | 6.6 |
| brand-overview | 7 | 6 | 7 | 9 | 6.9 |
| creator-overview | 7 | 6 | 8 | 9 | 7.1 |
| brand-campaigns list | 5 | 5 | 6.5 | 8.5 | 5.7 |
| campaign details (#holiday-sets, #retinol-launch) | 6.5 | 6 | 6.5 | 9 | 6.6 |
| admin-overview | 6.5 | 5.5 | 8 | 8.5 | 6.7 |
| admin-creators (sheet open) | 6.5 | 5.5 | 7 | 9 | 6.5 |
| admin-statements (sheet open) | 6.5 | 5.5 | 6.5 | 8 | 6.3 |
| sign-in | 6 | 5 | 6.5 | 8.5 | 6.0 |
| request-access | 6.5 | 5.5 | 7.5 | 8.5 | 6.6 |
| apply | 5.5 | 5 | 7 | 8.5 | 5.9 |
| invite | 6 | 5.5 | 7 | 8.5 | 6.3 |
| terms | 6 | 4.5 | 8.5 | 9 | 6.3 |
| onboarding-brand | 5.5 | 5 | 7 | 8.5 | 5.9 |
| Whole site | 6.5 | 5.5 | 7 | 8.5 | 6.5 |

Verdict: the rebrand is clean and disciplined and the settling grammar is the client's own idea, but the public site reads as a generic navy and electric-blue fintech template with a 34px logo tile, and the app reads as a well-made Mercury copy. Varun would likely see about 3 to 5.

Rebrand checks: no white-on-white or navy-on-navy text (all 39 pages, both widths); logo never recoloured, outlined or animated; no UI glows or gradient fills; no copy tells; no console errors; focus visible; reduced motion respected. A faint box shows around the lockup (band and email) under a brightness boost.

## Issues, ranked (critic's order) and what the developer did
1. Home hero: generic fintech; the brand is a 34px tile; the white browser window outshines the headline; the creator card's link row is cut by the fixed counter strip at 1440. Done: creator card lifted (the prototype's 12.8rem) so it sits whole above the strip. Open: making the 14-day bar the hero's signature object is a redesign (Varun's call, with checkpoint 3 b1).
2. Brand campaigns list at 1440 mostly empty; two rows share one serum photo. Open: the set has two product photos (copy.md a2 note); a richer list (sparklines, top creator) needs a design ruling.
3. Lockup box in the request access band and email header. Done: the email header now uses --c-night, the lockup's own ground. Open: a true-alpha lockup from the client (question 23).
4. Creator strip "bites" read as black rectangles on navy. Done: plain radius on the portraits.
5. Numeric table heads offset from their numbers; initials and portrait rows misaligned. Done: sort icon moved to the inside edge of right-aligned heads; avatar boxes equalised.
6. Phone tables hide the money off-screen. Open (after day 8, with b2 and b8).
7. Invite at 1440: Accept below the fold; blank label on the product photo. Open: layout change and a different photo need a ruling.
8. Brand overview short ranges repeat amounts; KPI label truncates at 390; uneven 7-day axis. Done: all-settling rows show the amount once with "All still settling"; KPI labels wrap.
9. Apply and onboarding-brand right cards: apply card size; "Invite accepted" label; onboarding card shows sales before Amazon is connected. Done: apply card sized to the column and sticky. Open: relabels need copy (copywriter), flagged.
10. Sign-in: card left edge at 32px vs the logo at 64px at 1440; card stretches at 390. Done: aligned and sized to content.
Also flagged: ".example" email domains read as test data (stand-in data from copy.md; swap list).
