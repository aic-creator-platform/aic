# Rebrand checkpoint: Chief Officer's decision (standing in for Varun), 2026-12-03

APPROVED WITH NOTES. The developer applies the rebrand (design/rebrand-handover.md) to all 39 pages together with the checkpoint 3 (a) fixes (build/checkpoint-3-notes.md) and these notes.

## Notes for the developer
1. Workspace initials tile ("LS", "IB"), sidebar on every app page, 1440 and the 390 drawer: letters are #1093FF on white, 3.2:1 at 10px, against the rule "accent is a fill, never text". Set them in --c-deep (or --c-accent-ink).
2. Request access band, Home, 1440 and 390: the feathered lockup shows a dark navy box. Use --c-night (#060A1F), the lockup's own ground, not --c-night-2 (spec 2b) so no box edge shows. Screenshot at both widths and check there is no visible rectangle. Show it at 240px, no added glow or shadow. The footer (--c-dark) keeps only the small mark tile, never the lockup.
3. White-label preview, admin settings, 1440 and 390: keep it typeset, but move its --wl-* defaults from Pine (#14432F, #4CC38A) to #0E1752 and #1093FF. A grep for the Pine values must then return nothing.
4. The full Home below the hero, every public single page, and the creator tab bar at 390 have not been seen in rebrand colours. Run qa.py, then capture the creators section, the 14-day band, the request access band, the footer, sign-in and invite at 1440 and 390 for the next checkpoint. Check every white window inside a .u-onNavy ancestor for white-on-white text.
5. Emails: the lockup src needs an absolute URL at deploy. Flag it; do not guess a domain.

## Decisions
1. Logo moment: one full-lockup moment, in the request access band, in place of the faint giant glyph (on --c-night, note 2). No line-and-node UI motif: the mark stays an image, used as is.
2. Creator bottom tab bar: stays white (2a ruling).
3. Montserrat as the wordmark stand-in: approved, only for the letters "AIC", on the swap list; --f-wordmark takes the real face when the client names it.
4. Public single pages: navy ground with the form or document on a white .u-onLight card. .t-docView in the app stays cream.
5. White-label preview tile: stays typeset; only its defaults change (note 3).

## Watch
- The hero's white browser window is the brightest thing on the first screen; add no more white mass there.
- Never animate, outline or recolour the mark.
- Copy spells out "AI Creator Accelerator" only where the copywriter places it.
