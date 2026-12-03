# Before launch

Carried over from the retired static site's README on 2026-12-03. Question numbers refer to the client questions in ../content/copy.md.

- Set `metadataBase` in app/layout.tsx to AIC's domain once it is known (canonical, og:url and an absolute og:image are left out until then).
- The email lockup (emails/ components, weekly and monthly) needs an absolute URL on AIC's domain when the emails are sent; it is relative now because the domain is not given (rebrand note 5).
- Swap list (all stand-ins, never labelled as such on screen):
  - The logo files are crops of the client's JPEG (no transparent PNG or SVG yet, question 23); Montserrat stands in for the wordmark face until the client names it (`--f-wordmark`).
  - The footer and email brand line "AIC Creator Platform, from AI Creator Accelerator" and the lockup alt text (question 24).
  - Product lines per campaign (Vitamin C serum, Vitamin C serum holiday set, Retinol night cream; question 22) and the Holiday sets and Retinol launch figures, links and placement tabs.
  - The weekly email figures ($12,848.91 for Nov 10 to Nov 16, its placement rows, Imani Brooks $2,490.87).
  - Brands: Haverly Skin, Northfield Naturals. Four stand-ins were renamed after a real-brand check on 2 Dec 2026 (Lumen Skin, Marlowe Baby, Stillwater Tea, Northbound Gear).
  - Creators and handles: Imani Brooks, Sadie Quinn, Marcus Webb, Ana Ferreira, Theo Lindqvist, Priya Raman, Jade Okafor, Lena Morales.
  - Campaigns: Winter glow, Holiday sets, Retinol launch, Spring reset.
  - Every figure, rate, delta and follower count; the tracking link strings.
  - The public counter strip totals (they read as AIC's public claims; confirm or remove).
  - "Ready to lock after Dec 14" (the locking rule is not given yet).
  - Stock photos (Unsplash Licence, docs/image-sources.md).
- Contact email (and phone, if any) for the footer.
- The Digital Heroes credit link points to digitalheroesstore.com; confirm the spelling.
- Legal text for Terms and Privacy, and the company's legal name for the copyright line.
- Every form submits through lib/actions/forms.ts, which returns OK for now; stage 13 wires the real writes. Pagers past page 1 need the backend too.
- copy.md update 2 lists the rest of the swap list: admins, brand teams, about 75 creator names and emails, campaign names and dates, link strings, API keys, webhook and billing URLs, statements, analytics figures.
- Copy still needed: the confirmation after "Send a test event" (Subscriptions). The developer's meta descriptions were checked by the copywriter on 3 Dec (four confirmed, two replaced).
