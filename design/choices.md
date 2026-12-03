# Choices: AIC Creator Platform (checkpoint 2a)

Chosen by the Chief Officer standing in for Varun, 2026-12-02. Judged from design/concepts.md and prototype/audition.html at 1440 and 390, with the brief (including Varun's answers), references/picks.md and the taste files.

CHOSEN: Concept 1, Money that settles. Type: Host Grotesk. Palette: Pine. Creator phones: bottom tab bar. Home: compact.

## 1. Concept: 1, Money that settles
The agreed offer has one design requirement in the client's own words: the 14-day window, "the dashboards will show this clearly". It also says refunds must be "shown clearly on the creator's statement". This concept turns both into the grammar of every money screen, and it fits the client's first priority, the dashboards. Keep the Concept 2 leaderboard (FotMob form pills, tier bar, placement chips) and the Concept 3 link chip as components inside it.

Watch in phase B:
- The 14-segment window bar under the headline figure is the concept's signature, and it is missing from the brand overview frames. It must be in the 2b prototype.
- Use one settling treatment everywhere. Concept 1's sketch uses striped bars; the brand overview uses a dotted line. Pick one for charts and keep it on brand, creator and Home.
- Settling amounts use the lighter ink, the dotted underline and the day count, and must still pass AA. Only amounts that really are still settling get the treatment.
- Lock dates are a business rule the client has not given us. "Locks on Dec 15 when the window closes" (creator 390) presents an invented rule as fact, and it conflicts with "Settling until Dec 14" in concepts.md. Write it as "Ready to lock after Dec 14", or similar, until the client confirms how locking works, and put it on the swap list.
- Use the offer's 14-day sentence word for word on every money screen.

## 2. Type: Host Grotesk
It comes closest to Mercury's Arcadia: light display figures, calm UI text, and no mono, like the primary reference. Its uniwidth digits are a real benefit in 200-row tables that tint and bolden on hover. Spline Sans Mono pushes the app towards a developer tool and belongs with Concept 3.

Watch in phase B:
- Tabular figures everywhere (font-variant-numeric: tabular-nums), including the raised cents.
- Display weight 360 and stress 600, both inside one headline, with no colour change and no full stop.
- Long tracking links need a middle ellipsis and a copy target of at least 44px at 390.
- With no mono, the small caps labels inside cards ("INVITE ACCEPTED", "OCTOBER STATEMENT") are Host Grotesk caps. They stay inside UI cards and never become section eyebrows on Home.
- Self-host the OFL files and keep the OFL licence file next to them. Read that licence file.

## 3. Palette: Pine
In Concept 1, green means settled money, so the brand and the "final" state reinforce each other, and the state ramp (settling amber, final green, locked deep pine) reads as one system. Marigold's accent sits in the settling pill's amber family. Tide is the default SaaS navy and blue, and reuses another client's logo colours.

Watch in phase B:
- Keep the bright accent #4CC38A to about 1% of an app screen, and never use it for text or lines on white (2.2:1).
- Define the brand deep green (calls to action), the money-in green and the "final" status as separate tokens. Check side by side that a Final pill never reads as a button.
- Keep the brick adjustment colour clearly apart from failure red.
- Avoid the generic green-fintech look: cream on Home and a deep pine band before the footer (Varun's pattern) give it warmth.
- Everything stays white-label tokens.

## 4. Creator phone navigation: bottom tab bar (Home, Links, Statements, Profile)
Creators are the phone users, and their job is repeated and quick: copy a link, check earnings, read a statement. A drawer hides Links behind two taps. The brief's own technique list asks for bottom navigation for creators. Brand and admin users at 390 keep Mercury's drawer.

Watch in phase B:
- Build the bar in Mercury's system: white, a hairline top border, no floating glass pill, no badge dots.
- Active tab in the deep tone, not the accent. Icons with labels underneath, every target at least 44px.
- Respect env(safe-area-inset-bottom), and the bar never covers the last row or the statement total.
- Campaign invites live on the creator's Home, so four tabs are enough. Keep the "Copy a link" pill on Home as well.

## 5. Home: compact
The client put public pages last, the day 8 preview milestone is close, and the 1a ruling set a compact Home with a creators section. "Compact" means fewer sections, not thin ones: each section must match Ramp's depth and finish.

Suggested order: hero with the collage and counter strip; how attribution works (link, click, Amazon sale, commission) in the settling grammar; for brands; the creators section with Kit's portrait proof strip; the 14-day line; the request access band; Varun's footer with the credit link. Build it after the in-app screens.

Watch in phase B:
- No three icon cards in a row.
- Stock photos in every image slot.
- The counter strip figures ("214 creators onboarded", "$1,204,880 sales attributed") would read as real public claims by AIC. They go on the swap list as stand-ins for the client to confirm or replace before launch.

## Other notes for phase B
1. The 2b prototype must include the brand overview at 1440 and the creator overview at 390 next to the Home hero (1a ruling 2).
2. Brand overview, top creators table, 1440: the form pills read as tiny unreadable squares. Make the six-week form legible at a glance, as on FotMob.
3. Brand overview, 1440: the Final, Settling and Projected toggle defaults to Settling. Decide the default on purpose (Final is the safer first view for a brand) and say why in the spec.
4. The Home headline is still a working line. The copywriter writes the final copy, with no full stop and no colour stress.
5. The client's "comparable user experience" ask (Lens flows) is still unseen. Agents do not open the Looms; this stays on Varun's list.
6. Confirm the brand overview's right edge (Share report, Projected, the Sales tile) is not cropped at a 1440 window. It looked like a lightbox artifact in the audition.

## Idea for Varun to consider (not added to taste/ideas.md; the Chief Officer's inference, not Varun's words)
- When a client has no photos or video, make their own product the hero media: real screens of their product, built live in their brand, instead of illustrations or empty boxes.
