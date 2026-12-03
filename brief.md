# Brief: AIC Creator Platform (Fiverr client: esarnooristani)

Client material read:
- prd/esarnooristani.pdf, 26 pages with no text layer, read as the images prd-rendered/page-01.png to page-26.png.
  - Pages 1 to 2: the Digital Heroes default project rules. These are the studio's rules, not the client's words.
  - Pages 2 to 23: the Fiverr inbox chat of 02 Dec 2026 between the client and Shreyansh (Digital Heroes).
  - Pages 23 to 26: Requirements / order updates. They hold the agreed offer, "AIC CREATOR PLATFORM: COMPLETE PACKAGE (10 BUSINESS DAYS)", and the Fiverr order questionnaire. Every questionnaire answer is "(Not answered)".
- status.md, Run notes, for the scope of this run.
- There is no assets/ folder.
- Not opened: the client's six Loom walkthroughs of Lens and the two lens-staging.deeplytrees.com links. They are video and a staging app, and Lens is a direct competitor (see section 10 and question 3).

Project type: custom. This run designs the UI/UX and builds it as a clickable front end: static HTML, CSS and JS with realistic stand-in data [stated] (run notes). The backend, database, auth, Amazon Ads API and hosting are outside this run [stated] (run notes). The run notes mark this scope as a studio assumption for Varun to confirm [stated].

Source tags: "(agreed offer)" marks the seller's proposal or offer text, which the client accepted. "(run notes)" marks status.md. "(industry check)" marks facts from web searches, not from the client.

## 1. The client in one paragraph
The client is Fiverr buyer esarnooristani, ordering for a company called AIC [stated]. The chat never says what AIC stands for [stated]. AIC's creators "earn different percentages based on whether sales come through ManyChat, Facebook bio buttons, or link-in-bio placements" [stated]. That points to a creator or influencer agency that runs creator programs for Amazon brands [inferred]. The client wants AIC's own creator attribution platform for Amazon brands, with "similar core functionality and user experience" to Lens by Deeplytrees, "with additional features customized for AIC" [stated]. It launches with about "10 brands and 200 creators" and must grow to "50+ brands and 1,000+ creators without needing a complete rebuild" [stated]. Later it should become "a standalone SaaS platform" that AIC can "offer ... to other brands and agencies" [stated]. The client says "We're still growing AIC" and wants "a long-term partnership" [stated]. Speed matters most to them: "Speed is extremely important to me" [stated].

## 2. What they sell, most important first
The product being designed is the platform itself.
1. Amazon creator attribution. Brands "connect their Amazon Ads account securely in a few clicks" [stated] (agreed offer). The platform creates a unique Amazon Attribution tag for each creator, brand, campaign and placement, and that tag is the creator's tracking link [stated] (agreed offer). Clicks, detail page views, add-to-carts, purchases, units sold and sales sync automatically [stated] (agreed offer).
2. Commissions and payouts. Each creator can have a percentage of sales, a flat monthly retainer, or both [stated] (agreed offer). "Each placement can have its own commission percentage per creator" [stated] (agreed offer). Then come refunds and adjustments, monthly statements, payout approval and locking, reconciliation and finance export [stated].
3. Dashboards for admin, brand and creator, with results by placement, "so you can see which channel performs best" [stated] (agreed offer).
4. Creator onboarding: brand management, campaign invites, creator applications, onboarding "pages and placements", and Discord notifications for applications and onboarding [stated].
5. Reports and SaaS features: weekly and monthly email reports, CSV export, cohort and trend analytics, brand API keys, white-label, subscription hooks, and sync monitoring with alerts [stated] (agreed offer).
- AIC's own business sells creator promotion to Amazon brands. The platform runs that business first and is sold as software later [inferred].

## 3. Who buys, and how they decide
- AIC's admin team manages "brands, creators, campaigns, commission rules and user access" [stated] (agreed offer). They judge the platform by how fast they can run 200 or more creators and how accurate the payouts are [inferred].
- Brands are Amazon sellers enrolled in Brand Registry, or vendors, in supported marketplaces [stated] (agreed offer). They see "campaign and creator performance, top creators and trends" [stated] (agreed offer). They judge by whether they trust the numbers and can see which creators and placements earn back their spend [inferred]. Each brand sees only its own data: "full data separation between brands" [stated].
- Creators post on social media and send buyers to Amazon through ManyChat, Facebook bio buttons and link-in-bio [stated]. They likely work on Facebook and Instagram, where ManyChat runs comment-to-DM links [inferred] (industry check). They see "their links, clicks, sales and earnings" [stated] (agreed offer). They decide whether to join a campaign from the invite and how quick onboarding is, and they stay if their earnings are clear [inferred]. Most will check it on a phone [inferred].
- Later buyers are "other brands and agencies" taking the platform as white-label SaaS [stated]. They will judge it by how polished and credible the public pages and the product look [inferred].
- What everyone has to understand: attribution "uses a 14 day window, so sales figures keep updating for two weeks after each click, and the dashboards will show this clearly" [stated] (agreed offer). Amazon credits the last click within those 14 days [inferred] (industry check).

## 4. What the site must make people do: primary action, then secondary
Public pages:
- Primary: an invited creator accepts the campaign invite and finishes onboarding until their tracking links are ready to copy [inferred, from the stated invite and onboarding flow].
- Secondary: a brand or agency requests access, and returning users sign in [inferred].

Inside the platform:
- Brand: connect Amazon Ads, then read which creators and placements drive sales [stated].
- Creator: copy the link for each placement, follow clicks, sales and earnings, and read the monthly statement [stated].
- Admin: set up a brand and campaign, invite creators, set commission rules, then approve and lock the monthly payouts [stated].

## 5. Pages and sections: requested [stated] and needed [inferred]
This run covers public pages, login, creator invite and onboarding, and the admin, brand and creator dashboards [stated] (run notes). The chat never asks for a marketing site. Public pages beyond invite, application and login come from the SaaS resale plan [inferred].

A. Public pages
- Home: what the platform does, who it is for (brands, creators, agencies), how attribution works from link to click to Amazon sale to commission, the three placements, a dashboard preview, the 14-day window in one plain line, then request access and sign in [inferred].
- A creators page (or a creators section on Home) that explains links, placements, statements and getting paid [inferred]. The Art Director decides whether it is a page or a section.
- Request access or contact, for brands and agencies [inferred].
- Creator application form [stated: "new creator applications"].
- Campaign invitation page for one creator, like the client's Lens example ".../invite/[handle]" [stated: "Example Creator Campaign Invitation"].
- Terms and Privacy [inferred]. Pricing is not built until the plans are known; subscription hooks are stated, the plans are not [inferred].

B. Login and access
- Sign in, which sends each user to the admin, brand or creator area [stated: "Secure login with roles for admin, brand and creator"].
- Forgot and reset password, and accept a team invite by setting a password [inferred].

C. Brand onboarding
- Create the brand account [stated as a Lens step, "Creating a Lens Account"; inferred for AIC].
- Connect the Amazon Ads account: the Amazon consent step, then choose the advertiser profile and marketplace, then an eligibility note about Brand Registry [stated: the connection; inferred: the steps].

D. Creator invite and onboarding [stated: "campaign invites and creator onboarding (pages and placements)"; Lens Loom "Creator Onboarding, Connecting Accounts & Creating Tracking Links"]
- Invite, then create account, then profile and social accounts ("Connecting Accounts"), then choose placements (ManyChat, Facebook bio button, link-in-bio), then the tracking links for each placement ready to copy, then the creator dashboard [stated: the parts; inferred: the order].
- Application received and pending-review states for creators who applied without an invite [inferred].

E. Admin dashboard [stated features, inferred screen split]
- Overview: totals across brands for sales, clicks and earnings owed, sync health, items needing action
- Brands: list, brand detail, add brand
- Creators: a list that works for 200 up to 2,000 creators, creator profile, applications queue
- Campaigns: list, create a campaign, invite creators
- Tracking links: by creator, brand, campaign and placement
- Commission rules for each creator: a percentage for each placement, a retainer, or both
- Statements and payouts: monthly statements, adjustments including refunds, approve, lock, reconciliation, finance export
- Reports: weekly and monthly email reports, CSV export
- Analytics: cohorts and trends
- Users and roles
- Sync monitoring and alerts
- Settings: Amazon connection, Discord webhook, brand API keys, white-label, subscription hooks

F. Brand dashboard [stated: "campaign and creator performance, top creators and trends", results by placement]
- Overview with the funnel (clicks, detail page views, add-to-carts, purchases, units, sales) and the still-settling last 14 days [stated: metrics and window; inferred: layout]
- Campaigns, creators with a top-creators leaderboard, placements comparison [stated]
- Reports and CSV export [stated]
- Settings: Amazon connection, API keys [stated: "Brand API keys"], team members [inferred]

G. Creator dashboard [stated: "their links, clicks, sales and earnings"]
- Overview: this month's earnings, split by placement [stated: by placement]
- Links: copy one for each campaign and placement [stated]
- Campaigns and new invites [inferred]
- Statements: monthly, with refunds and adjustments "shown clearly on the creator's statement" [stated] (agreed offer)
- Profile and payout details [inferred]

H. Emails and notifications [inferred]
- Weekly and monthly report emails [stated feature], campaign invite email, and the look of a Discord notification [inferred].

States every screen needs [inferred]: empty (a new brand with no data, a creator with no clicks yet), loading, sync error, settling figures, locked statement, role-based navigation, and phone layouts, which matter most for creators.

## 6. Assets: what the client has, what is missing
- Has: the product name in the agreed offer, "AIC Creator Platform" [stated]. Nothing else: no logo, colors, fonts, photos, video or copy [stated: no assets folder, and the questionnaire is unanswered].
- The client also holds Lens material: six Loom walkthroughs (creating an account, connecting Amazon, creator onboarding and tracking links, a manager overview) and two Lens staging links [stated]. They offered "screenshots or a separate walkthrough of the admin dashboards, creator management, and reporting features" [stated]. None have been received [stated].
- Missing: logo or wordmark, palette, typefaces, AIC's domain, real brand and creator names, real figures, commission rates, pricing plans and legal text [stated: absent].
- Plan until they arrive: realistic stand-in data (fictional brands, creators, campaigns and figures at launch scale), licensed stock photos of creators for the public pages, and a swap list [inferred, studio practice]. Stand-ins are never labelled demo, sample or placeholder on screen [inferred, studio rule]. Never reuse a real handle from the client's Lens links [inferred].
- Wordmark: a typeset "AIC" wordmark stands in until a logo arrives, and it goes on the swap list [inferred]. See question 2.

## 7. The client's preferences: likes, dislikes, sites they mentioned, their own words
- Likes: Lens by Deeplytrees. "We're looking for similar functionality and a comparable user experience" [stated]. "I'd like our platform to have similar core functionality and user experience, with additional features customized for AIC" [stated].
- Dislikes: none stated.
- Sites mentioned: Lens (deeplytrees.com, lens-staging.deeplytrees.com) [stated]. The seller noted that the link opens Deeplytrees' marketing page, not the platform [stated].
- Their own words: "I'm looking to build this properly" [stated]. "built to scale" [stated]. "Speed is extremely important to me" [stated]. "delivering quickly without sacrificing quality" [stated].
- Style: the questionnaire's color scheme, fonts and example-site questions are all "(Not answered)" [stated]. The visual direction is open and comes from the Scout's shortlist and the pick at checkpoint 1b [inferred].
- "Comparable user experience" means matching Lens's screens, steps and features, not its look [inferred]. Lens is a direct competitor and is never the visual reference [inferred, studio rule].

## 8. Voice: how the client talks
- The chat has two registers [stated]. Long messages are polite and structured, with numbered points, bold asks and a partnership tone: "I'm serious about getting started", "long-term partnership". Short messages are blunt and urgent: "Share with me fast please", "We need to get moving", "Let's do it".
- Words the client uses, to reuse in the UI: creators, brands, campaigns, placements, tracking links, commissions, retainers, statements, payouts, adjustments, reconciliation [stated].
- For the product [inferred]: plain, direct, numbers first, with short labels. Brand-facing copy is businesslike and exact. Creator-facing copy is friendlier and casual, and sized for a phone. No hype. Money and the 14-day window are explained in one plain sentence each.

## 9. Constraints: deadline, budget signals, platform, integrations, accessibility, licences
- Deadline: all development "within 10 business days, by 15 December if we start today" [stated] (agreed offer, 02 Dec 2026). The client wrote "I really need this platform completed within 2 weeks maximum" [stated]. The front end has to be ready early so the backend can wire into it [inferred].
- Delivery terms: daily previews, an agreed test checklist, and 2 rounds of revisions [stated] (agreed offer). This run should produce screens the client can preview early [inferred].
- Budget signals: "I'm trying to keep our initial investment manageable" [stated]. It is one Fiverr order, with a delivery bonus paid at the end if delivery is on time [stated]. Most amounts are blank in the export [stated].
- Platform for this run: a static front end with stand-in data [stated] (run notes). Studio convention: global CSS first, then global JS, then one HTML file per page [stated] (CLAUDE.md). Build so a developer can wire it later: consistent components and one data shape per entity [inferred].
- Integrations appear in the UI but are not wired up: Amazon Ads and Amazon Attribution, Discord webhooks, email reports, CSV export, brand API keys, white-label and subscription hooks [stated: features; inferred: not wired in this run].
- Amazon rules that shape the UI:
  - Attribution is only for Brand Registry sellers and vendors in supported marketplaces [stated] (agreed offer).
  - Show the 14-day window clearly [stated] (agreed offer).
  - Amazon Attribution "reports purchases and sales but not returns, so refunds are recorded as adjustments by your admin and shown clearly on the creator's statement" [stated] (agreed offer).
- Not included: "In-platform creator payments, third-party service fees" [stated] (agreed offer). Payouts are approved, locked and exported. There is no send-money action [inferred].
- Scale: "10 brands and 200 creators" at launch, then "50+ brands and 1,000+ creators" [stated]; the offer says 2,000+ creators [stated] (agreed offer). Tables need search, filters, sorting, pagination and bulk actions [inferred].
- Data separation [stated]: brand users never see other brands. Only admins get a brand switcher [inferred].
- White-label [stated]: the product name, logo and colors are tokens that can be swapped, and any studio credit can be removed [inferred].
- Devices: admin and brand users mostly work on desktop. Creators are often on phones [inferred]. QA covers mobile, tablet and desktop; Chrome, Firefox, Safari and Edge; every link; every form [stated] (Digital Heroes default rules, page 1).
- Accessibility: the client says nothing about it [stated]. Aim for WCAG AA contrast, keyboard access for tables and forms, and tabular figures for numbers [inferred].
- Ownership: AIC owns "the source code, GitHub repository, database, hosting, and infrastructure" [stated]. Use no studio-only services in the front end [inferred].
- Licences: fonts and stock photos must be licensed for a commercial SaaS product [inferred].
- The taste files come from one marketing site (Acrylic Pros). The public pages can follow them. The app screens need their own conventions from this project's reference [inferred].

## 10. Competitors (never used as a primary reference)
- Lens by Deeplytrees: the client's benchmark for features and flows [stated]. Web searches found nothing public about it [inferred] (industry check).
- Amazon creator affiliate and attribution platforms in the same market: Levanta, Archer Affiliates, Amazon Creator Connections, Superfiliate, Stack Influence, Wayward, and impact.com's Amazon tools [inferred] (industry check).
- These are for feature and flow research only. They are never a primary or section-donor reference [inferred, studio rule].

## 11. Open questions (at most 5)
Varun is not in this session, so the questions are listed here and not asked. Each one gives the default the pipeline uses until it is answered.
1. Scope of the public pages. The run notes assume this is front end only. Does the client want a marketing site at launch (Home, creators, request access), or only sign in, campaign invite and creator application pages? Default: a compact public site (Home, a creators page or section, request access, creator application, invite page, Terms, Privacy) plus every in-app screen. No pricing page.
2. Brand identity. Does AIC have a logo, colors or fonts, and what does AIC stand for? Should the product be "AIC Creator Platform", or does the SaaS it will be sold as need a name of its own? Default: a typeset "AIC" wordmark, a palette from the chosen reference, and the name "AIC Creator Platform", all on the swap list.
3. Lens material. The six Loom walkthroughs are video and were not watched in this run. Can we get the Lens screenshots the client offered (admin dashboards, creator management, link creation, reports), plus their note on what they like and would change? Default: flows built from the chat and the agreed offer only.
4. Roles and accounts. The client shared a "Manager overview" Loom: is there a manager role as well as admin, brand and creator? Do brands sign up themselves, or does AIC's admin create brand accounts and invite brand users? Default: three roles. The admin creates brands and invites their users. New brands use the request-access form.
5. Creator onboarding. What does a creator give at onboarding (social handles, ManyChat use, payout details, anything else)? Does every creator pass an application review, or only those who apply without an invite? Default: profile, social accounts, placements and a payout email. Invited creators go straight to links. Open applications wait for admin approval, which sends a Discord notification.

## 12. Reference search plan
- Structure fit: the primary reference must show two things that can be inspected live. (a) A product marketing site for a platform with several user roles that shows its real product UI, not abstract art: hero, how it works, sections for each audience (brands, creators), features, proof, and a clear sign-in. (b) As much of the product as can be seen without an account (public demo, product tour, interactive docs): a sidebar app shell, KPI tiles, time-series and funnel charts, dense sortable tables, a multi-step onboarding, and settings or integrations screens. Section donors can cover what the primary lacks: invite acceptance and an onboarding stepper, a 200-row data table, a statement or invoice document view, status pills for pending, settling, final and locked, and a phone dashboard for creators.
- Media fit: product-led and type-led. The client has no photos, video or logo. The UI renders and the numbers are the main media, with licensed stock photos of creators filming on phones for the creator side of the public pages. Kill references that depend on 3D renders, custom illustration systems or footage we cannot supply.
- Mood words: precise, trustworthy, quick, calm under heavy data, warm toward creators.
- In-niche keywords: Amazon attribution platform, creator affiliate platform, influencer commission tracking, affiliate program software, partner portal dashboard, creator payouts dashboard, campaign analytics dashboard, tracking link manager, creator onboarding flow, SaaS admin dashboard.
- Synonyms for the niche: creator affiliate software, influencer marketing platform, partnership management platform, performance creator marketing, affiliate tracking software, attribution analytics, creator commerce platform.
- Adjacent businesses (same world, different business): link-in-bio tools, DM automation tools for creators, creator payout and invoicing tools, profit analytics for marketplace sellers, creator storefront and social commerce apps, influencer agency CRMs.
- Cross-niche analogies (world, and why):
  - Business banking and spend management: money people have to trust, approval and lock flows, and statements, all calm and exact.
  - Payroll and contractor payments: a monthly statement for each person, a fixed retainer plus variable pay, adjustments, and approving then locking a pay run. This is the commission loop almost one for one.
  - Royalty dashboards for musicians: earnings split by source that settle late, statements written for the talent, and a warmer tone on the earner's side.
  - Sports stats and league tables: leaderboards of top performers, splits by channel, and trends over a season. This matches top creators and results by placement.
  - Parcel tracking: clear stages over time and honest "still updating" states. This matches the funnel and the 14-day window.
- Technique words: sidebar app shell, role-based navigation, KPI tiles with deltas and sparklines, funnel chart, stacked bars by placement, leaderboard table, sortable and filterable table with a sticky header, date range picker with compare, status pills, copy-to-clipboard link chip, onboarding stepper with progress, setup checklist, empty states, skeleton loading, toasts, statement document view, CSV export, settings tabs, API key reveal, webhook test button, admin brand switcher, bottom navigation on phones for creators, a product-UI hero on the marketing page, tabular figures.
- Exclusions: the client's own domains (none known yet; add AIC's domain when it arrives). Lens by Deeplytrees, including deeplytrees.com and lens-staging.deeplytrees.com. Direct competitors: Levanta, Archer Affiliates, Amazon Creator Connections, Superfiliate, Stack Influence, Wayward and impact.com. Everything in evals/sealed.md. Also kill any candidate whose look depends on the default SaaS template moves in taste/anti-slop.md: purple gradients on white, three icon cards in a row, generic Inter or system type.

## Varun's answers (Chief Officer standing in for Varun, checkpoint 1a, 2026-12-02)

Verdict: APPROVED WITH NOTES. Where these notes differ from sections 1 to 12 above, these notes win.

### Fixes to the brief
1. Section 9, budget and delivery: the final deal (seller, 2:30) is three payments, not one order. A custom offer now, a second one "around day 8 once the platform is built and you've seen it working on the preview links", and the delivery bonus at the end if on time. The day 8 gate is a milestone: the clickable front end must be viewable on preview links by about 10 to 11 December. Deploys are Varun's call.
2. Section 5, priority order, in the client's own order (2:14 message): (1) admin, brand and creator dashboards; (2) creator onboarding and tracking link generation; (3) commissions, payouts and reporting; (4) Discord and SaaS settings; (5) public pages last. The hero prototype at checkpoint 2b and the "homepage" build at 2c must include in-app screens: the brand overview at 1440 and the creator overview at 390, beside the public Home hero. The client is buying a platform, not a marketing site.
3. Section 6, image slots inside the app: creator avatars are stock portraits on leaderboards, profiles and invites (initials only in dense 200 row tables); campaign and product thumbnails are stock product photos; fictional stand-in brands are typeset names, never invented logo symbols. No slot ships empty.
4. Section 5C: the admin creates each brand and invites its users (see ruling 4). The "last click" line in section 3 comes from an industry search; keep it out of UI copy and use the offer's own 14 day sentence.

### Rulings on the open questions
1. Public pages: keep the default, except the creators material is a section on Home, not its own page. Terms and Privacy are short stand-in pages on the swap list, flagged as needing the client's legal text before go-live, and built after the in-app screens. No pricing page.
2. Identity: the name is "AIC Creator Platform" (from the agreed offer). The wordmark is a typeset "AIC" with no invented symbol. Colours are a palette from the chosen reference, built as white-label tokens. Never spell out what AIC stands for. All of it is on the swap list.
3. Lens material: flows come from the chat and the agreed offer only. Agents do not open the Loom videos or the lens-staging links, and never reuse the "kittyqueen" handle. For Varun: "comparable user experience" is the client's main design ask, so Varun or Shreyansh should watch the five Looms and request the screenshots the client offered (features and flows only) before checkpoint 2b.
4. Roles: three roles. The admin creates each brand and invites its users; a brand user sets a password, then connects Amazon Ads. New brands arrive through the request access form. No manager role, but lay out the Users and roles screen so one can be added later. The Manager Loom question stays open for Varun.
5. Creator onboarding: keep the default (profile, social accounts, placements, payout email, all stand-in fields on the swap list). Invited creators go straight to their links; open applicants wait for admin approval. Discord fires when an application arrives and when onboarding steps are done, not only on admin approval.

## Varun's answers, 2026-12-03 (Varun himself): the client's logo
- The client's logo is in assets/logo.jpeg (1600 x 1600 JPEG, mark and wordmark on a dark navy ground, no transparent or vector version yet). Varun: use it as the brand colours and the brand guidelines overall. This replaces the Pine palette chosen at 2a and overrides 1a ruling 2 and the "No purple" watch item in references/picks.md, because the client's own brand comes first.
- What AIC stands for is now known from the logo: "AI Creator Accelerator" [stated, logo]. The product name stays "AIC Creator Platform" (from the agreed offer). The company's legal name is still unknown.
- The mark: a radial network of nodes and branching lines around a bright core, with a soft glow, blue at the centre shading to violet at the tips.
- The wordmark: white, wide geometric sans caps, "AI CREATOR" over a smaller, tracked "ACCELERATOR".
- Colours sampled from the file: navy ground #04050A to #0E1752 (deepest #03081B); electric blue core #0E91FD; cyan #20B6F3 to #5CC8F0; periwinkle #557CE5; violet #6758E5 to #695DEF; white text.
- Swap list and client question: a transparent PNG or SVG of the logo, the mark on its own, and the wordmark's font name.

## Client message, 2026-12-03 (pasted by Varun)
- AIC confirmed it needs Amazon Ads API approval to integrate with Amazon Attribution, and wants to start the partner approval under AIC's business account now [stated].
- Self-service link generation, creators making their own unique Attribution links inside the platform with nobody creating links in Amazon, is "one of the most important features we're building" [stated].
- They asked whether Amazon-made attribution links can be imported for now if approval is slow [stated].
- Technical answer and application checklist: build/amazon-attribution-api.md.
