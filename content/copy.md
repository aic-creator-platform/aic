# Copy: AIC Creator Platform

Copywriter, 2026-12-02. Sources: brief.md (including Varun's answers), design/design-spec.md, design/choices.md, design/checkpoint-2b-notes.md, design/handover.md, the three prototype screens, and all 26 PRD pages (prd-rendered/). The Loom videos and the Lens and lens-staging links were not opened.

## How to read this file
- Plain text is the copy that goes on the page. In headlines, " / " marks the row break, and **bold** marks the words set at 600 inside a 360 headline (same colour, no italics). Headlines never end in a full stop.
- Lines that start with "Note:" are for the Developer. They never go on the page.
- In the app, names, handles, figures, rates, dates and link strings are stand-ins from the swap list in design/handover.md. The stand-ins this file adds are listed in "New stand-ins" near the end. The page never labels any of them as a sample or a demo.
- "AIC" is the product's short name and a white-label token. The full product name is AIC Creator Platform. AIC stands for "AI Creator Accelerator" (the client's logo, Varun's answers 2026-12-03). "Update 2026-12-03 (4)" at the end of this file lists the only places that spell it out. Never use "AI Creator Accelerator" as a legal entity or in the copyright line.

## Fixed lines
Use these word for word.

1. **The 14-day sentence**, the PRD's own words (page 3), as checkpoint 2b note 1 sets it:
   "Attribution data uses a 14 day window, so sales figures keep updating for two weeks after each click."
   - It ends in a full stop in UI notes, emails and body copy. When it is set as a display line (the Home 14-day band) it has no full stop.
   - It goes on every money screen: the Home 14-day band, brand overview, creator home, admin overview, campaign invite page, statements (admin and creator), the Amazon-connected screen, the weekly and monthly report emails, and the campaign invite email.
   - Note: the prototype says "Attribution uses a 14 day window". Change it to "Attribution data uses" on brand-overview.html (line 116) and creator-overview.html (line 94). Also fix design-spec.md conflict 12, as note 1 asks.
2. **Refunds**, from the agreed offer (page 9). Only the reader changes:
   - Brand screens: "Amazon Attribution reports purchases and sales but not returns, so refunds are recorded as adjustments by your admin and shown clearly on the creator's statement."
   - Creator screens: "Amazon Attribution reports purchases and sales but not returns, so refunds are recorded as adjustments by your admin and shown clearly on your statement."
   - Admin screens: "Amazon Attribution reports purchases and sales but not returns, so record refunds here as adjustments. They show clearly on the creator's statement."
3. **Eligibility**, from the offer (page 3): "Amazon Attribution is only available to sellers enrolled in Brand Registry and to vendors, in supported marketplaces, so each brand must qualify."
4. **Lock timing** (a stand-in, from choices.md): "Ready to lock after Dec 14". Never write a lock date as a rule.

## Voice
- Brand and admin copy is businesslike and exact, numbers first. Creator copy is friendlier and shorter, says "you" and "your", and is sized for a phone. No hype anywhere.
- Use the client's own words as the UI vocabulary: creators, brands, campaigns, placements, tracking links, commissions, retainers, statements, payouts, adjustments, reconciliation.
- Placements are always named the same way: ManyChat, Facebook bio button, Link-in-bio. Write "link-in-bio" in lowercase mid-sentence.
- Buttons are sentence case and start with a verb: "Copy", "Accept invite", "Lock statement".
- Money:
  - In the app, show dollars and cents: $1,206.80.
  - Round only in Projected, with "about" in front: about $52,060.
  - Negative adjustments take the minus sign: −$22.40. Never a hyphen or a dash.
- Dates read "Dec 2". Ranges use "to" ("Nov 3 to Dec 2"), never a dash.

## Shared UI (every role)

### States: pill text and tooltip
| State | Pill | Tooltip |
|---|---|---|
| Settling | Settling | Still inside its 14 day window, so this figure can still change. |
| Final | Final | Its 14 day window has closed, so this figure won't change. |
| Projected | no pill; "about" before the figure | An estimate of where settling figures are likely to end up. Never used on a statement. |
| Locked | Locked | This statement is closed. It is the record for the month. |
| Adjustment | Adjustment | A change your admin added, such as a refund. |
| Failed | Failed | The last Amazon sync didn't finish. Figures are from the last good sync. |

Other pills use the same recipe:
- Pending review, Invited, Not connected: amber.
- Active, Approved, Live, Connected: green.
- Ended, Draft, Declined: a neutral tint.

Note: Worth's recipe has three hues. The neutral tint is new, so the AD should confirm it. "Approved" sits between Final and Locked on statements; it has no pill in the spec yet.

### Settling amounts
- Long form: "$19,870.15 more is still settling"
- Short form in tiles: "+$19,870 settling"
- Day count: "day 9 of 14"

### Window bar
- Group label (screen readers): "The last 14 days of clicks, oldest first"
- Each day's name: "Nov 24, day 9 of 14, $1,464.42 reported so far"
- Ends: "Nov 19" and "Today"
- Readout on hover or focus: "Nov 24, day 9 of 14: $1,464.42 reported so far"
- The app counts the click's own day as day 1 (the purchase window: "Clicked Nov 30, day 3 of 14" on Dec 2).

### Copy, toasts and errors
- Copy button: "Copy", then "Copied" for 2 seconds. Live region: "ManyChat link copied".
- Saved: "Saved"
- Save error: "That didn't save. Check your connection and try again."
- CSV: "Your CSV is downloading."

### Empty, loading and error states
- Brand with no sales yet: "No sales yet" / "Sales show here as Amazon reports them, once your creators share their links."
- Creator with no clicks yet: "No clicks yet" / "Copy a link, post it, and your clicks show up here."
- Creator with no links: "No links yet" / "Accept a campaign invite and your links appear here."
- Filters with no match: "Nothing matches these filters." with the link "Clear filters"
- Loading: no visible words. Screen readers hear "Loading".
- Sync error banner (brand): "Amazon sync failed at 8:12. Figures are from the last good sync." Button: "Reconnect Amazon Ads"
- Sync error banner (admin): "Copperleaf Kitchen's Amazon sync failed at 8:12. Figures are from the last good sync." Button: "Retry now"
- Top bar sync slot: "Synced 4 min ago", "Syncing", or the Failed pill with "Sync failed"
- Page not found: "This page doesn't exist" / "The link may be wrong, or the page has moved." Button: "Go to your dashboard" (signed in) or "Back to home" (public)

---

## Page: Home (index.html)
- Meta title: "AIC Creator Platform: creator sales on Amazon, tracked to the payout"
- Meta description: "AIC Creator Platform, from AI Creator Accelerator. A tracking link for every creator, campaign and placement, with Amazon sales synced through to each monthly statement."
- OG title: "AIC Creator Platform"
- OG description: "Creator sales on Amazon, tracked to the payout. A tracking link for every creator, campaign and placement."

### Header
- Wordmark: "AIC" with "Creator Platform"
- Links: How it works / For brands / For creators
- Right: Sign in / Request access
- Menu button: aria "Open menu", "Close menu"
- Skip link: "Skip to content"

### 390 menu sheet
- Rows: How it works / For brands / For creators / Apply as a creator
- Pinned at the bottom: Sign in / Request access
- Glimpse window: the hero's purchase window, same copy as below.

### Hero
- Headline: "Creator sales on Amazon, / **tracked to the payout**"
- Subline: "A tracking link for every creator, campaign and placement. Amazon sales sync on their own, and every monthly statement shows what is final and what is still settling."
- Buttons: "Request access" (primary, arrow) / "Apply as a creator" (ghost)

### Hero panel
- Screen-reader description: "A look inside AIC: a creator copies her ManyChat link, a shopper's purchase is attributed on day 3 of its 14 day window, the brand's overview counts final sales, and the creator's October statement is locked."
- Brand overview window:
  - Bar: "Overview" / "Haverly Skin" / "Synced 4 min ago"
  - Side nav: Overview, Campaigns, Creators, Placements, Tracking links, Reports
  - Main: "Final sales from creators", "$28,346.25", "$19,870.15 more is still settling"
  - Window ends: "Nov 19", "Today"
  - Tiles: Clicks 18,420 / Purchases 575 / Sales $28,346
- Creator card:
  - Caps label: "Invite accepted"
  - Name and handle: "Imani Brooks", "@imanimakes", "48.2K"
  - Pill: "Joined Winter glow"
  - Link label: "ManyChat link, Haverly Skin" and "12%"
  - Button: "Copy", which flips to "Copied"
- Creator phone:
  - "Hi Imani"
  - Caps label: "Purchase attributed"
  - "Vitamin C serum", "12% of $58.00", "$6.96", "Day 3 of 14"
  - Statement rows:
    - "October statement" with the Final and Locked pills, then "One refund adjustment, −$22.40"
    - "November statement" with the Settling pill, then "Ready to lock after Dec 14"
  - Earnings: "Earned so far, last 30 days", "$1,284.50", "$212.30 still settling"
- 14-day thread bar (2b note 2), with three markers:
  - Under the creator card: "Day 1, link tapped"
  - Beside the phone: "Day 3, purchase attributed"
  - At the end: "Day 14, final", then the Locked pill
  - Note: note 2 says "day 0" for the copied link. The app counts the click's own day as day 1, so the marker says "Day 1" to match the purchase window's "day 3 of 14". The AD should confirm.

### Counter strip
- "Across AIC"
- "Creators onboarded 214" / "Clicks this month 182,406" / "Sales attributed $1,204,880" / "Statements locked 196"
- "Synced 4 min ago"
- Note: these totals read as AIC's public claims. They stay as stand-ins only until the client confirms or replaces them; otherwise the strip comes out before go-live (2b decision 5).

### How attribution works (id how-it-works)
- Heading: "Follow one sale / **from link to statement**"
- Sentence: "Here is one sale from a ManyChat link, start to finish. The same four steps run for every creator, campaign and placement."
- Note: the spec gives the crops no captions. Each step's title and sentence sit above its crop, because a list of steps needs a real sentence for each item.

1. **Copy the link**
   - Sentence: "Each creator gets their own tracking link for each placement: ManyChat, a Facebook bio button and link-in-bio. Every link is a unique Amazon Attribution tag for that creator, brand, campaign and placement."
   - Crop: "ManyChat link" / "Haverly Skin, Winter glow" / the link string / "Copy"
2. **A shopper taps it**
   - Sentence: "The link opens the product on Amazon. The click is counted, then the detail page views and add-to-carts that follow."
   - Crop: "Clicks, ManyChat" / "1,104" / "Counted at the click"
3. **Amazon reports the sale**
   - Sentence: "When the shopper buys, the purchase, units and sales sync back from Amazon against that creator's link. The amount shows as settling until its 14 day window closes."
   - Crop: "Purchase attributed" / "Vitamin C serum, 2 units" / "$58.00" / Settling pill / "Day 3 of 14"
4. **The creator earns**
   - Sentence: "Commission is worked out at that creator's rate for the placement, plus any monthly retainer. Amazon Attribution doesn't report returns, so refunds go on the creator's statement as adjustments."
   - Crop: "Commission, ManyChat" / "12% of $58.00" / "$6.96" / "November statement"

### For brands (id for-brands)
- Heading: "See which creators sell, / **and through which link**"
- Intro: "Connect your Amazon Ads account in a few clicks. Your dashboard shows campaign and creator performance, top creators and trends, with weekly and monthly email reports and CSV export. Each brand only ever sees its own data."
- Card 1:
  - Title: "Final sales, with the last 14 days in view"
  - Body: "The big figure is what Amazon has finished reporting. Under it, a bar for each of the last 14 days shows how much is still settling, so recent days never read as a drop in sales."
- Card 2:
  - Title: "Sales by placement"
  - Body: "ManyChat, Facebook bio button and link-in-bio each get their own line, for every creator and campaign, so you can see which channel performs best."
- Fine print under the cards: the eligibility sentence (fixed line 3).
- Crops: the same copy as the brand overview screen below.

### Creators section (id for-creators)
- Heading, centred: "Every sale from your links, / **and what it earns you**"
- Proof strip, name and role line:

| Name | Role line |
|---|---|
| Imani Brooks | ManyChat, Haverly Skin |
| Theo Lindqvist | Facebook bio button, Northfield Naturals |
| Marcus Webb | Link-in-bio, Haverly Skin |
| Jade Okafor | ManyChat, Northfield Naturals |
| Priya Raman | Link-in-bio, Haverly Skin |
| Lena Morales | Facebook bio button, Northfield Naturals |
| Sadie Quinn | ManyChat, Haverly Skin |
| Ana Ferreira | Link-in-bio, Northfield Naturals |

- Note: Haverly Skin role lines name each creator's top placement in the prototype's leaderboard data (global.js). Northfield Naturals has no data yet, so its lines are free stand-ins.

- Strip control: aria "Pause the creator strip" / "Play the creator strip"
- Under the strip: "Pick the placements you use, copy a link for each one, and follow your clicks, sales and earnings from your phone. Your monthly statement shows commission by placement, any retainer and any refund adjustments, line by line."
- Ghost link: "Apply as a creator"
- Note: stock faces with stand-in names on a public page. They go on the swap list, and question 7 asks for real creators.

### The 14-day line
- Display line, no full stop: "Attribution data uses a 14 day window, so sales figures keep updating for two weeks after each click"
- Caption row under the bar:
  - Left end: "Day 1, the click"
  - Over the segments: "Settling"
  - Right end: "Day 14"
  - After the bar: "Final"
- Bar aria: "A 14 day window: settling from the click on day 1 to day 14, then final"
- Note: the spec's captions were "Day 1, Today, Day 14, Final". On Home the bar shows a general window, not a dated one, so "Today" has no meaning there. It became "Settling". The AD should confirm.

### Request access band
- Headline: "Creators selling your products / **on Amazon?**"
- Sentence: "Brands and agencies can request access. The AIC team sets up each brand and invites its team, then you connect Amazon Ads in a few clicks."
- Button: "Request access"

### Footer
- Contact block, in V's contact slot:
  - "Brands and agencies" with the large link "Request access"
  - "Creators" with the large link "Apply as a creator"
- Line: "AIC Creator Platform, from AI Creator Accelerator. Creator attribution for Amazon brands, tracked from the link to the monthly statement."
- Columns:
  - Product: How it works / For brands / For creators
  - Account: Sign in / Forgot password
  - Legal: Terms of use / Privacy
- "Back to top"
- Bottom row: "© 2026 AIC" and "Created with love by Digital Heroes" (links to digitalheroesstore.com; spelling to confirm)
- Footer photo: decorative, alt=""
- Note: the spec leads the footer with an email, which the client hasn't given (CLIENT COPY REQUIRED). The two access links hold that slot until it arrives. I dropped the spec's "Company" column because there is no company page or company fact to link to.

---

## Page: Request access (request-access.html)
- Meta title: "Request access: AIC Creator Platform"
- Meta description: "For Amazon brands and agencies. Track creator sales by creator, campaign and placement, from the tracking link to the monthly statement."

### Form
- Heading: "Request access to AIC"
- Intro: "AIC tracks what each creator sells for your brand on Amazon, link by link, and turns it into commissions and monthly statements. Tell us about your brand or agency, and the AIC team will set up your account."
- Info row above the form: the eligibility sentence.
- Fields:
  - "Your name"
  - "Work email"
  - "Company name"
  - "You are": "A brand selling on Amazon" / "An agency running creator programs for brands"
  - "Amazon marketplaces", with the help line "Where your products sell, for example Amazon.com."
  - "Brand Registry": "Enrolled in Brand Registry" / "We're a vendor" / "Not yet" / "Not sure"
  - "Roughly how many creators do you work with?", tagged "Optional"
  - "Anything else we should know?", tagged "Optional"
- Button: "Send request"
- Errors: "Enter your name." / "Enter an email we can reply to." / "Choose one."

### Sent
- Heading: "Thanks, your request is in"
- Body: "The AIC team will reply by email. If your brand qualifies, they'll set up your account and send you an invite to set your password."
- Button: "Back to home"

### Brand overview crop (right)
- aria-hidden, with this screen-reader line: "A brand's overview in AIC: final sales from creators, what is still settling, and sales by placement."

---

## Page: Creator application (apply.html)
- Meta title: "Apply as a creator: AIC Creator Platform"
- Meta description: "Tell AIC where you post and how you send people to Amazon. Approved creators can join brand campaigns and get a tracking link for each placement."

### Form
- Heading: "Apply as a creator"
- Intro: "Tell us where you post and how you send people to Amazon. The AIC team reviews every application. Once you're approved, you can be invited to brand campaigns and get a tracking link for each placement you use."
- Fields:
  - "Full name"
  - "Email"
- "Your social accounts" group:
  - Help line: "Add each account you post from."
  - Row fields: Platform (Instagram, Facebook, TikTok, YouTube, Other) / Handle / Followers
  - Link: "Add another account"
- "Where you share links" group:
  - Help line: "Pick all that apply. You'll get a separate link for each one."
  - ManyChat: "Links that ManyChat sends in your DMs."
  - Facebook bio button: "The button on your Facebook profile or page."
  - Link-in-bio: "The link page in your bio."
- "Anything else?", tagged "Optional", with the help line "What you post about, brands you've worked with, anything that helps."
- Button: "Send application"

### Application received
- Heading: "Thanks, your application is in"
- Pill: "Pending review"
- Checklist card: Received / Under review / Approved
- Body: "The AIC team reviews each application. Once you're approved, you can accept campaign invites and get your links."
- Link: "Back to home"

---

## Page: Campaign invite (invite.html, the /invite/handle page)
- Meta title: "Northfield Naturals invited you to Spring reset: AIC"
- Meta description: "Accept to get your tracking links for ManyChat, your Facebook bio button and link-in-bio."
- noindex

### Invite card
- Product photo: see the alt text table.
- Small line: "For Imani Brooks, @imanimakes"
- Brand, typeset: "Northfield Naturals"
- Campaign: "Spring reset"
- Body: "Northfield Naturals would like you on their Spring reset campaign. Accept, and you get a tracking link for each placement you use."
- "Your commission":

| Placement | Rate |
|---|---|
| ManyChat | 10% |
| Link-in-bio | 8% |
| Facebook bio button | 6% |

- Caption: "A share of the sales each link brings in."
- Retainer row, only when one is set: "Monthly retainer" and the amount
- The 14-day sentence
- Buttons: "Accept invite" / "Not now"

### After the buttons
- Accepted, signed in:
  - Heading: "You're in"
  - Body: "Your Spring reset links are ready."
  - Button: "See your links"
- Accepted, new creator: go to creator onboarding, step 1.
- Not now (signed in): "Invite saved. It stays on your Home screen."
- Invite closed:
  - Heading: "This invite is no longer open"
  - Body: "It may have been accepted already, or withdrawn. Sign in to see your campaigns."
  - Button: "Sign in"

---

## Pages: Terms of use and Privacy (terms.html, privacy.html)
These are short stand-in pages, built after the in-app screens. Before go-live they need the client's own legal text (ruling 1, on the swap list). They only describe what the platform does, from the agreed offer. They make no legal promises the client hasn't made.

### Terms of use
- Meta title: "Terms of use: AIC Creator Platform"
- Meta description: "How AIC Creator Platform works for admins, brands and creators."
- Heading: "Terms of use"
- Intro: "These terms cover your use of AIC Creator Platform as an admin, a brand or a creator."
- Section "Accounts and roles": "Everyone signs in with their own account. Admins manage brands, creators, campaigns, commission rules and user access. Brand users see only their own brand's data. Creators see their own links, clicks, sales and earnings."
- Section "Amazon data": "Sales data comes from Amazon Attribution, through each brand's connected Amazon Ads account. Attribution data uses a 14 day window, so sales figures keep updating for two weeks after each click. Amazon Attribution reports purchases and sales but not returns, so refunds are recorded as adjustments by an admin and shown on the creator's statement."
- Section "Commissions and statements": "Commission is worked out from each creator's attributed sales, at the rate set for each placement, plus any monthly retainer. An admin approves and locks each monthly statement. Payments to creators are made outside the platform."
- Section "Questions": "Contact the AIC team through the request access form."

### Privacy
- Meta title: "Privacy: AIC Creator Platform"
- Meta description: "What AIC Creator Platform collects, who can see it, and why."
- Heading: "Privacy"
- Section "What we collect": "Account details: your name, email and password. For creators: social accounts and follower counts, the placements you use, and a payout email. For brands: the Amazon Ads connection and the attribution data it reports, which is clicks, detail page views, add-to-carts, purchases, units sold and sales."
- Section "Who sees it": "Each brand's data is kept apart from every other brand's. Brand users see only their own brand. Creators see only their own links and earnings. AIC admins see what they need to run campaigns and statements."
- Section "Notifications": "New creator applications and onboarding steps can post to a Discord channel chosen by the AIC team. Brand teams can get weekly and monthly email reports."
- Section "Questions": "Contact the AIC team through the request access form."

---

## Login and access

### Sign in (sign-in.html)
- Meta title: "Sign in: AIC Creator Platform"
- Meta description: "Sign in to AIC as an admin, brand or creator."
- Heading: "Sign in to AIC"
- Fields: "Email" / "Password" (toggle: "Show", "Hide")
- Link: "Forgot password?"
- Button: "Sign in"
- Error: "That email and password don't match. Try again, or reset your password."
- Under the form:
  - "New brand or agency?" with the link "Request access"
  - "Creator without an invite?" with the link "Apply as a creator"
- Right panel: the hero's creator card and purchase window, static, with the same copy. aria-hidden.

### Forgot password (forgot-password.html)
- Meta title: "Reset your password: AIC Creator Platform" (noindex)
- Heading: "Reset your password"
- Body: "Enter the email you sign in with, and we'll send you a link to set a new one."
- Field: "Email"
- Button: "Send reset link"
- Link: "Back to sign in"
- Sent:
  - Heading: "Check your email"
  - Body: "If that email has an AIC account, a link to set a new password is on its way."

### Reset password (reset-password.html)
- Meta title: "Set a new password: AIC Creator Platform" (noindex)
- Heading: "Set a new password"
- Fields: "New password" / "Type it again"
- Button: "Save password"
- Errors:
  - "The passwords don't match."
  - "This link has expired." with the link "Send a new link"
- Done:
  - Heading: "Password saved"
  - Body: "Sign in with your new password."
  - Button: "Sign in"

### Accept a team invite
This is the brand onboarding "Account" step, below.

---

## Brand onboarding (onboarding-brand.html)
- Meta title: "Set up Haverly Skin: AIC Creator Platform" (noindex)
- Checklist rail title: "Set up Haverly Skin"
- Steps: Account / Connect Amazon Ads / Choose profile and marketplace
- Screen-reader state for each step: "Done", "Current step", "Not started"

### Step 1: Account
- Heading: "Join Haverly Skin on AIC"
- Body: "The AIC team invited you to see Haverly Skin's creator sales. Set a password, then connect your brand's Amazon Ads account."
- Fields: "Your name" / "Email" (read only) / "Password"
- Button: "Create account"

### Step 2: Connect Amazon Ads
- Heading: "Connect your Amazon Ads account"
- Body: "AIC uses Amazon Attribution to create a tracking link for each creator and placement, and to sync clicks, detail page views, add-to-carts, purchases, units sold and sales. You'll sign in with Amazon and approve access there."
- Info row above the action: the eligibility sentence.
- Buttons: "Connect Amazon Ads" / "Do this later"
- Waiting: "Waiting for Amazon to confirm"
- Error: "Amazon didn't confirm access. Try again, and sign in with the Amazon account that manages this brand's ads." Button: "Try again"

### Step 3: Choose profile and marketplace
- Heading: "Choose your profile and marketplace"
- Body: "Pick the Amazon Ads profile that runs Haverly Skin, and the marketplace where its products sell."
- Fields:
  - "Advertiser profile", with the stand-in option "Haverly Skin, seller"
  - "Marketplace", with the stand-in option "Amazon.com, United States"
- Button: "Finish setup"
- No profiles found: "No advertiser profiles came back for this Amazon account. Check that you signed in with the account that manages this brand's ads." Button: "Connect again"

### Connected
- Heading: "Haverly Skin is connected"
- Body: "Sales show on your overview as Amazon reports them. Attribution data uses a 14 day window, so sales figures keep updating for two weeks after each click."
- Button: "Go to your overview"

---

## Creator invite and onboarding (onboarding-creator.html, phone first)
- Meta title: "Get your links: AIC Creator Platform" (noindex)
- Progress row: Account / Profile / Placements / Links

### Step 1: Account
- Heading: "Create your account"
- Body: "You're joining Spring reset for Northfield Naturals."
- Fields: "Full name" / "Email" / "Password"
- Button: "Continue"
- Link: "Already have an account? Sign in"

### Step 2: Profile and social accounts
- Heading: "Your profile"
- Body: "Add the accounts you post from, so the team knows where your links will go."
- Fields:
  - "Display name"
  - "Social accounts" rows (Platform / Handle / Followers), with the link "Add another account"
  - "Payout email", with the help line "The email AIC uses for your payouts."
- Button: "Continue"

### Step 3: Choose placements
- Heading: "Where will you share your links?"
- Body: "Pick every placement you use. You get a separate link for each one, and each can have its own commission rate."
- Tiles: the same three descriptions as the application form. Each tile also shows this campaign's rate: 10%, 8%, 6%.
- Button: "Get my links"

### Step 4: Links ready
- Heading: "Your links are ready"
- Body: "Copy each link into the placement it's named for, so every sale is counted in the right place."
- Rows: ManyChat / Link-in-bio / Facebook bio button, each with "Copy"
- Button: "Go to your dashboard"

### Open applicants
They see the "Application received" state from the creator application page.

---

## Admin

### App chrome
- Workspace row: the AIC tile, "All brands", "Admin"
- Brand switcher menu: "All brands", the brand list, then "Add brand"
- Nav:
  - Overview
  - Brands 10
  - Creators 214
  - Applications 6
  - Campaigns 14
  - Tracking links 1,284
  - (separator)
  - Commission rules
  - Statements and payouts
  - Reports
  - Analytics
  - (separator)
  - Users and roles
  - Sync monitoring
  - Settings
- Sidebar foot: "All brands syncing" / "Synced 4 min ago". On failure: "1 brand failed to sync"
- Top bar:
  - Search: "Search brands, creators, campaigns and links"
  - Date range: "Last 30 days"
  - aria labels: "Notifications", "Your account"
- Account menu: "Your profile" / "Sign out"
- Notifications panel:
  - Title: "Notifications"
  - Items: "Jade Okafor applied" / "Copperleaf Kitchen's sync failed" / "9 October statements are ready to lock"
  - Empty: "Nothing new"

### Overview (admin-overview.html)
- Meta title: "Overview, all brands: AIC Creator Platform"
- Meta description: "Creator earnings owed, sales and clicks across every brand, sync health and what needs action."
- Title: "Overview", with the range "Nov 3 to Dec 2"
- Figure:
  - Label: "Creator earnings for November"
  - Line under it: "$14,206.75 of it is still settling. Ready to lock after Dec 14."
  - Then the window bar, then the 14-day sentence.
  - Note: the spec's label is "Earnings owed this month". On Dec 2, "this month" would mean two days of December, so the label names the month.
- Strip:

| Tile | Meta line |
|---|---|
| Sales | "+$X settling" |
| Clicks | "Counted at the click" |
| Creators active | "of 214" |
| Items needing action | "Across 4 lists" |

- "Amazon sync" tile:
  - Link: "Sync monitoring"
  - Healthy row: "Haverly Skin", "Synced 4 min ago"
  - Failed row: "Copperleaf Kitchen", Failed pill, "Last good sync at 8:12", action "Retry"
- "Needs action" tile:
  - "6 creator applications to review", action "Review"
  - "9 October statements ready to lock", action "Open"
  - "2 brands haven't connected Amazon Ads", action "View"
  - "1 brand sync failed", action "Retry"

### Brands (admin-brands.html)
- Meta title: "Brands: AIC Creator Platform"
- Meta description: "Every brand on AIC, its Amazon Ads connection, campaigns, creators and sales."
- Title: "Brands". Button: "Add brand"
- Search: "Search brands"
- Columns: Brand / Marketplace / Amazon Ads / Campaigns / Creators / Final sales, 30 days / Last sync
- Amazon Ads values: Connected / Invite sent / Not connected / Failed
- Empty:
  - Heading: "No brands yet"
  - Body: "Add your first brand, and its team gets an email invite."

### Add a brand (dialog)
- Heading: "Add a brand"
- Body: "Create the brand, then invite the person who manages its Amazon Ads. They set a password and connect Amazon Ads themselves."
- Fields: "Brand name" / "Marketplace" / "Brand user's name" / "Brand user's email"
- Info row: the eligibility sentence.
- Button: "Add brand and send invite"
- Toast: "Brand added. Invite sent."

### Brand detail (admin-brand.html)
- Meta title: "Haverly Skin: AIC Creator Platform"
- Header: brand name, Connected pill, "Amazon.com"
- Buttons: "View as brand" / "Invite a brand user"
- Tabs: Overview / Campaigns / Creators / Team / Amazon connection / API keys
- Banner while an admin views a brand's screens: "You're viewing Haverly Skin as an admin." Button: "Back to all brands"

### Creators (admin-creators.html)
- Meta title: "Creators: AIC Creator Platform"
- Meta description: "Every creator across all brands, with links, sales, earnings and status."
- Title: "Creators". Buttons: "Invite to campaign" / "Export CSV"
- Search: "Search by name, handle or email"
- Chips, each with its count: All / Active / Invited / Applied
- Filters: Brand / Campaign / Placement
- Columns: Creator (name over @handle) / Brands / Campaigns / Placements / Clicks / Final sales / Earned, November / Status
- Pager: "1 to 100 of 214", "Previous", "Next"
- Bulk bar: "3 selected" / "Invite to campaign" / "Export CSV" / "Clear selection"
- No search match: "No creators match that search."

### Creator detail (admin-creator.html)
- Meta title: "Imani Brooks: AIC Creator Platform"
- Card:
  - "Imani Brooks", "@imanimakes", Active pill
  - Social accounts with follower counts
  - Stat strip: "Clicks, 30 days" / "Final sales, 30 days" / "Earned, November"
- Sections:
  - "Links": rows by campaign and placement, each with "Copy"
  - "Commission rules": rows, with the link "Edit"
  - "Statements": rows with status pills
- Buttons: "Invite to campaign" / "Edit commission rules"

### Applications (admin-applications.html)
- Meta title: "Applications: AIC Creator Platform"
- Meta description: "Creator applications waiting for review."
- Title: "Applications"
- Chips, each with its count: New / Under review / Approved / Declined
- Columns: Creator / Social accounts / Placements / Applied / Waiting / Status
- Waiting column: "3 days", with urgency shown as text colour
- Row action: "Review"
- Review panel:
  - Shows the name, social accounts with counts, placements and the "Anything else?" answer
  - Buttons: "Approve" / "Decline"
- After approving:
  - Toast: "Jade Okafor is approved."
  - Toast action: "Invite to campaign"
- Decline dialog:
  - Heading: "Decline Jade Okafor's application?"
  - Buttons: "Decline" / "Cancel"
- Pinned checklist card:
  - Title: "After you approve"
  - Items:
    - "The creator can accept campaign invites"
    - "They choose placements and get a link for each one"
    - "Discord gets a message as they finish each onboarding step"
- Empty:
  - Heading: "No new applications"
  - Body: "Discord gets a message when one arrives."

### Campaigns (admin-campaigns.html)
- Meta title: "Campaigns: AIC Creator Platform"
- Meta description: "Every campaign across all brands, with creators, dates and sales."
- Title: "Campaigns". Button: "Create campaign"
- Chips: Live / Scheduled / Ended / Draft
- Columns: Campaign / Brand / Creators / Starts / Ends / Final sales / Settling / Status

### Create a campaign (dialog)
- Heading: "Create a campaign"
- Fields:
  - "Brand"
  - "Campaign name"
  - "Amazon product", with the help line "Paste the product page link or its ASIN. Every tracking link in this campaign points here."
  - "Starts"
  - "Ends", tagged "Optional"
- Button: "Create campaign". It opens "Invite creators" next.

### Invite creators (dialog)
- Heading: "Invite creators to Winter glow"
- Search: "Search creators"
- "Commission for this invite": ManyChat % / Facebook bio button % / Link-in-bio %
- "Monthly retainer", tagged "Optional", with the help line "Added to each monthly statement on top of commission."
- "Message", tagged "Optional", with the help line "Shown on their invite page."
- Button: "Send 3 invites"
- Toast: "3 invites sent"

### Tracking links (admin-links.html)
- Meta title: "Tracking links: AIC Creator Platform"
- Meta description: "Every tracking link by creator, brand, campaign and placement."
- Title: "Tracking links"
- Intro: "Each link is a unique Amazon Attribution tag for one creator, brand, campaign and placement."
- Filters: Brand / Campaign / Placement / Creator
- Columns: Link / Creator / Brand / Campaign / Placement / Clicks / Purchases / Final sales / Created
- Row action: "Copy"

### Commission rules (admin-commissions.html)
- Meta title: "Commission rules: AIC Creator Platform"
- Meta description: "What each creator earns, by placement, retainer or both."
- Title: "Commission rules"
- Intro: "Set what each creator earns: a percentage of sales for each placement, a flat monthly retainer, or both."
- Picker: "Creator"
- Rows:

| Row | Value | Action |
|---|---|---|
| ManyChat | 12% | Save |
| Link-in-bio | 10% | Save |
| Facebook bio button | 8% | Save |
| Monthly retainer | $500.00 | Save |

- Summary line: "Imani Brooks earns 12% of ManyChat sales, 10% of link-in-bio sales and 8% of Facebook bio button sales, plus a $500.00 monthly retainer."
- Toast: "Saved"
- Error: "Enter a percentage from 0 to 100."

### Statements and payouts (admin-statements.html)
- Meta title: "Statements and payouts: AIC Creator Platform"
- Meta description: "Monthly creator statements: approve, lock, reconcile and export for finance."
- Title: "Statements and payouts"
- Tabs: Statements / Reconciliation
- Controls: month select "October 2026", Brand filter
- Chips: Settling / Final / Approved / Locked
- Columns: Creator / Brand / Commission / Retainer / Adjustments / Total / Status
- Bulk actions: "Approve selected" / "Lock selected"
- Ghost button: "Export for finance"
- Note under the table: the admin refund sentence and the 14-day sentence.

### Statement (admin document view)
- Breadcrumb: Statements and payouts / Imani Brooks / October 2026
- Sheet header: caps label "Statement", then "Imani Brooks", "@imanimakes", "October 2026", "Haverly Skin", then the status pill
- Lines:

| Line | Amount |
|---|---|
| Commission, ManyChat, 12% of $2,938.33 | $352.60 |
| Commission, Link-in-bio, 10% of $2,389.00 | $238.90 |
| Commission, Facebook bio button, 8% of $1,466.25 | $117.30 |
| Retainer, October | $500.00 |
| Refund adjustment, Haverly Skin orders (brick) | −$22.40 |
| Total | $1,186.40 |

- Notes at the foot of the sheet: the 14-day sentence, then the admin refund sentence.
- Buttons: "Add adjustment" / "Approve payout" / "Lock statement"
- Status lines: "Approved Nov 16" / "Locked Nov 18"
- On a settling statement, Lock is disabled and shows "Ready to lock after Dec 14".
- Approve toast: "Payout approved: $1,186.40"
- Lock dialog:
  - Heading: "Lock the October statement?"
  - Body: "Locking makes this the record of Imani Brooks's October earnings: $1,186.40."
  - Buttons: "Lock statement" / "Cancel"
- "Add an adjustment" dialog:
  - Type: "Refund, taken off the total" / "Other"
  - Fields: "Amount" / "Note for the creator" (help line: "Shown on their statement.")
  - Button: "Add to statement"
- "Export for finance" dialog:
  - Body: "A CSV of approved and locked statements for the month you choose."
  - Field: "Month"
  - Button: "Export CSV"

### Reconciliation (tab)
- Intro: "Check each month's locked statements against what was paid out."
- Columns: Month / Statements / Locked total / Paid out / Difference
- Note: the client hasn't said what reconciliation checks against (question 10).

### Reports (admin-reports.html)
- Meta title: "Reports: AIC Creator Platform"
- Meta description: "Weekly and monthly email reports for every brand, and CSV exports."
- Title: "Reports"
- "Email reports":
  - Intro: "Weekly and monthly reports go to each brand's team by email."
  - Each row: brand / "Weekly" toggle / "Monthly" toggle / "3 recipients" / "Edit"
  - Button: "Send a test"
- "CSV export":
  - Intro: "Choose what to export and a date range."
  - Options: Sales by day / Sales by creator / Sales by placement / Tracking links / Statements
  - Button: "Export CSV"

### Analytics (admin-analytics.html)
- Meta title: "Analytics: AIC Creator Platform"
- Meta description: "Trends and creator cohorts across all brands."
- Title: "Analytics"
- Tabs: Trends / Cohorts
- Trends:
  - Intro: "Sales, clicks and creator earnings by week, across all brands or for one."
  - Controls: "All brands" / "Weekly" / "Monthly"
- Cohorts:
  - Intro: "Creators grouped by the month they joined. Each row follows that group's sales in the months after."
  - Columns: Joined / Creators / Month 1 to Month 6
  - Months still settling take the dotted style.

### Users and roles (admin-users.html)
- Meta title: "Users and roles: AIC Creator Platform"
- Meta description: "Who can sign in to AIC, and what each role can see."
- Title: "Users and roles". Button: "Invite user"
- Columns: Name / Email / Role / Brand / Last active / Status
- Role descriptions:
  - Admin: "Manages brands, creators, campaigns, commission rules and user access."
  - Brand: "Sees one brand's campaigns, creators and reports, and never another brand's."
  - Creator: "Sees their own links, clicks, sales and earnings."
- Invite dialog:
  - Heading: "Invite a user"
  - Fields: Name / Email / Role / Brand (shown when Role is Brand)
  - Button: "Send invite"
- Note: build the Role column so a fourth role fits (ruling 4).

### Sync monitoring (admin-sync.html)
- Meta title: "Sync monitoring: AIC Creator Platform"
- Meta description: "Every brand's Amazon Ads sync, failures first."
- Title: "Sync monitoring"
- Intro: "Every brand's Amazon Ads sync. Failures show first."
- Columns: Brand / Last good sync / Status / Message
- Failed row message: "Amazon didn't accept the connection. Ask the brand to reconnect Amazon Ads."
- Action: "Retry now"
- "Alerts":
  - Toggle: "Email me when a brand's sync fails"
  - Field: "Recipients"

### Settings (admin-settings.html)
- Meta title: "Settings: AIC Creator Platform"
- Meta description: "Amazon Ads API access, Discord, brand API keys, white-label and subscription hooks."
- Tabs: Amazon Ads API / Discord / API keys / White-label / Subscriptions

**Amazon Ads API**
- Title: "Amazon Ads API access"
- Body: "AIC needs its own Amazon Ads API access as a tool provider. Each brand then connects its own Amazon Ads account."
- Status: "Approved" or "Waiting for Amazon"

**Discord**
- Title: "Discord notifications"
- Body: "Post to a Discord channel when a creator applies and when a creator finishes an onboarding step."
- Field: "Webhook URL", with the help line "Create a webhook in your Discord channel's Integrations settings and paste its URL here."
- Toggles: "New creator application" / "Onboarding step finished"
- Button: "Send a test message"
- Toast: "Test message sent to Discord"
- Preview: see Emails and notifications.

**API keys**
- Title: "Brand API keys"
- Body: "Each key belongs to one brand."
- Button: "Create key". Its dialog has the fields "Brand" and "Key name".
- Each row: "Haverly Skin, Reporting key", "Created Nov 12, last used 2 days ago", "aic_live_••••3f9a", with "Reveal" / "Copy" / "Revoke"
- Revoke dialog:
  - Heading: "Revoke this key?"
  - Body: "Anything using it stops working straight away."
  - Buttons: "Revoke key" / "Cancel"

**White-label**
- Title: "White-label"
- Body: "Change the name, logo and colours people see when AIC runs under another brand or agency."
- Fields: "Product name" / "Short name" / "Logo" / "Main colour" / "Accent colour"
- "Preview"
- Button: "Save"

**Subscriptions**
- Title: "Subscription hooks"
- Body: "Send subscription events to your billing system when AIC is sold to other brands and agencies."
- Field: "Endpoint URL"
- Buttons: "Send a test event" / "Save"

---

## Brand

### App chrome
- Workspace row: "Haverly Skin", "Brand"
- Nav: Overview / Campaigns 3 / Creators 38 / Placements / Tracking links 114 / Reports / Settings
- "Live campaigns" group:
  - "Winter glow", "18 creators, ends Dec 31"
  - "Holiday sets", "12 creators, ends Dec 24"
  - "Retinol launch", "8 creators, ends Jan 15"
- Sidebar foot: "Amazon Ads connected" / "Synced 4 min ago"
- Top bar: search "Search creators, campaigns and links", date range "Last 30 days"

### Overview (brand-overview.html)
- Meta title: "Overview, Haverly Skin: AIC Creator Platform"
- Meta description: "Final and settling sales from creators, the funnel by day, sales by placement and top creators."

**Page head**
- Title: "Overview", with the range "Nov 3 to Dec 2"
- Buttons: "Export CSV" / "Share report"
- Toasts: "Your CSV is downloading." / "Report link copied."

**Figure, per view**

| View | Label | Line under the figure |
|---|---|---|
| Final | "Final sales from creators" | "$19,870.15 more is still settling from clicks in the last 14 days." |
| Settling | "Sales from creators, with settling" | "$19,870.15 of it is still settling from clicks in the last 14 days." |
| Projected | "Projected sales from creators", figure as "about $X" | "An estimate. Final so far: $28,346.25." |

- Toggle: Final / Settling / Projected. Group label: "Show sales as"
- Then the window bar, then the 14-day sentence.

**KPI tiles**

| Tile | Meta line |
|---|---|
| Clicks | "Counted at the click" |
| Detail page views | "+3,852 settling" |
| Add to carts | "+972 settling" |
| Purchases | "+502 settling" |
| Units sold | "+584 settling" |
| Sales | "+$19,870 settling" |

- Delta, screen readers: "up on the previous 30 days" / "down on the previous 30 days"
- Strip group label: "Choose what the chart shows"

**Chart tile**
- Title follows the tile: "Sales by day", "Clicks by day", "Detail page views by day", "Add to carts by day", "Purchases by day", "Units sold by day"
- Legend: Final / Still settling / Projected
- Hint at rest: "Nov 3 to Dec 2. Point at a day to read it."
- Readout:
  - "Nov 24: $1,464.42 so far, day 9 of 14, about $1,690 projected"
  - Final days read "Nov 12: $1,522.08, final"
- Projected band tooltip (2b note 3): "Where settling days are likely to end up, so recent days don't read as a drop in sales."
- Chart aria: "Sales by day, last 30 days. The last 14 days are still settling. Use the arrow keys to read each day."

**Placements tile**
- Title: "Sales by placement". Column: "Share"
- Rows show the placement and its click count ("ManyChat, 7,202 clicks"), the amount, "+$9,021 settling" and the share
- Foot line: "ManyChat earns $1.79 in sales per click, against $1.36 for link-in-bio."

**Top creators**
- Title: "Top creators"
- Chips: All placements / ManyChat / Facebook bio button / Link-in-bio
- Link: "All 38 creators"
- Columns: # / Creator / Form, last 6 weeks / Move / Clicks / Purchases / Final sales
- The last column changes with the view: "Sales, with settling" / "Projected sales"
- Move, screen readers: "1 place up", "2 places down", "No change"
- Legend:
  - "Top 10% of creators"
  - "Sales up on the week before" / "Level" / "Down"
  - "Latest week is underlined"
- Note: the form pills compare each week with the one before, because the client has given no creator targets. Question 1 asks.

### Campaigns (brand-campaigns.html)
- Meta title: "Campaigns, Haverly Skin: AIC Creator Platform"
- Meta description: "Haverly Skin's campaigns, creators and sales."
- Title: "Campaigns"
- Columns: Campaign / Creators / Dates / Final sales / Settling / Status
- Empty:
  - Heading: "No campaigns yet"
  - Body: "The AIC team sets up campaigns for your brand. They show here once they start."
- Campaign detail:
  - Title: "Winter glow"
  - Meta line: "18 creators, ends Dec 31"
  - The figure block, as on the overview
  - Tabs: Creators / Placements / Tracking links

### Creators (brand-creators.html)
- Meta title: "Creators, Haverly Skin: AIC Creator Platform"
- Meta description: "Every creator working with Haverly Skin, ranked by sales."
- Title: "Creators"
- Search: "Search creators"
- Columns: Creator / Campaigns / Placements / Clicks / Purchases / Final sales / Settling / Form
- Empty:
  - Heading: "No creators yet"
  - Body: "Creators show here once they accept an invite to one of your campaigns."

### Placements (brand-placements.html)
- Meta title: "Placements, Haverly Skin: AIC Creator Platform"
- Meta description: "ManyChat, Facebook bio button and link-in-bio, compared."
- Title: "Placements"
- Intro: "ManyChat, Facebook bio button and link-in-bio, compared across all your creators."
- Columns: Placement / Clicks / Detail page views / Add to carts / Purchases / Units sold / Final sales / Sales per click

### Tracking links (brand-links.html)
- Meta title: "Tracking links, Haverly Skin: AIC Creator Platform"
- Meta description: "Every tracking link for Haverly Skin's creators."
- Title: "Tracking links"
- Intro: "Each link is a unique Amazon Attribution tag for one creator, campaign and placement."
- Columns: Creator / Campaign / Placement / Link / Clicks / Purchases / Final sales
- Row action: "Copy"

### Reports (brand-reports.html)
- Meta title: "Reports, Haverly Skin: AIC Creator Platform"
- Meta description: "Email reports and CSV exports for Haverly Skin."
- Title: "Reports"
- "Email reports":
  - Toggles: "Weekly report" / "Monthly report"
  - "Who gets them", with the link "Add a recipient"
- "CSV export": the same options as the admin page, without Statements. Button: "Export CSV"

### Settings (brand-settings.html)
- Meta title: "Settings, Haverly Skin: AIC Creator Platform"
- Meta description: "Amazon Ads connection, API keys and team for Haverly Skin."
- Tabs: Amazon connection / API keys / Team

**Amazon connection**
- Connected pill
- "Haverly Skin, seller, Amazon.com"
- "Last sync 4 min ago"
- Buttons: "Reconnect" / "Disconnect"
- Disconnect dialog:
  - Heading: "Disconnect Amazon Ads?"
  - Body: "Sales stop syncing until you connect again."
  - Buttons: "Disconnect" / "Cancel"

**API keys**
- Body: "Keys for Haverly Skin only."
- Rows: as on the admin page

**Team**
- Body: "People who can see Haverly Skin in AIC."
- Table: Name / Email / Last active
- Foot: "To add or remove someone, contact the AIC team."

---

## Creator

### App chrome
- Workspace row: "Imani Brooks", "Creator"
- Nav: Home / Links 6 / Statements / Profile
- "Campaigns" group:
  - "Winter glow", "Haverly Skin, ends Dec 31"
  - "Spring reset", "Northfield Naturals, invite"
- Sidebar foot: "Links live" / "Synced 4 min ago"
- Bottom tab bar (phones): Home / Links / Statements / Profile

### Home (creator-overview.html)
- Meta title: "Home, Imani Brooks: AIC Creator Platform"
- Meta description: "Your links, what you've earned, what is still settling, and your statements."
- Greeting: "Hi Imani"
- Buttons: "Copy a link" (primary) / "All links"

**Earnings**
- Label: "Earned so far, last 30 days". Figure: $1,284.50
- Split: "Commission" $784.50 / "Retainer, November" $500.00
- Line: "$212.30 of it is still settling, from your last 14 days of clicks."
- Then the mini window bar, then the 14-day sentence.
- Chart: last 14 days dotted, with the projected band (2b note 3)

**By placement**
- Title: "By placement". Column: "Commission"
- Rows:
  - "ManyChat", "1,104 clicks, 12% commission", $402.10, "$118.40 settling"
  - "Link-in-bio", "812 clicks, 10% commission", $251.30, "$61.20 settling"
  - "Facebook bio button", "494 clicks, 8% commission", $131.10, "$32.70 settling"
- Foot: "Each placement has its own commission rate."
- Note: replace the prototype's "Each placement has its own commission rate, set in your campaign." The client material sets rates per creator and placement; it never says the campaign sets them.

**Statements**
- Title: "Statements". Link: "All statements"
- Rows:
  - "November statement", "Ready to lock after Dec 14", $1,206.80, Settling pill
  - "October statement", "Includes a −$22.40 refund adjustment", $1,186.40, Locked pill

**Invite row**
- "Northfield Naturals invited you"
- "Spring reset, 10% on ManyChat"
- Button: "View" (screen readers: "View the Northfield Naturals invite")

### Copy a link sheet
- Title: "Copy a link". Close aria: "Close"
- Sub-line: "Haverly Skin, Winter glow campaign. Each placement has its own link, so sales are counted where they came from."
- Rows: ManyChat / Link-in-bio / Facebook bio button, each with "Copy"
- Screen readers hear "Copy ManyChat link"
- Status after copying: "ManyChat link copied"

### Links (creator-links.html)
- Meta title: "Links, Imani Brooks: AIC Creator Platform"
- Meta description: "Your tracking links, one for each placement in each campaign."
- Title: "Links"
- Intro: "One link for each placement in each campaign. Put each one only where it's named, so its sales are counted in the right place."
- Group head: "Winter glow" / "Haverly Skin, ends Dec 31"
- Each row: placement, "1,104 clicks, 12%", the link, "Copy"
- Empty: the creator "No links yet" state.

### Statements (creator-statements.html)
- Meta title: "Statements, Imani Brooks: AIC Creator Platform"
- Meta description: "Your monthly statements: commission by placement, retainer and adjustments."
- Title: "Statements"
- Intro: "One statement a month: commission by placement, any retainer and any refund adjustments."
- Rows: as on Home, with every month listed

**Statement view (creator)**
- The same sheet as the admin view, with no action buttons
- Foot notes: the 14-day sentence and the creator refund sentence
- November lines:

| Line | Amount |
|---|---|
| Commission, ManyChat, 12% of $3,000.83 | $360.10 |
| Commission, Link-in-bio, 10% of $2,235.00 | $223.50 |
| Commission, Facebook bio button, 8% of $1,540.00 | $123.20 |
| Retainer, November | $500.00 |
| Total | $1,206.80 |

- The November total takes the settling style, with the line "Ready to lock after Dec 14".

### Profile (creator-profile.html)
- Meta title: "Profile, Imani Brooks: AIC Creator Platform"
- Meta description: "Your details, social accounts, placements and payout email."
- Title: "Profile"
- Sections:
  - "About you": Name / Email
  - "Social accounts": rows, with the link "Add another account"
  - "Placements you use": the three toggle tiles
  - "Payout details": "Payout email", with the help line "The email AIC uses for your payouts."
  - "Password": "Change password"
- Buttons: "Save changes" / "Sign out"

---

## Emails and notifications

### Weekly report (to a brand's team)
- Subject: "Haverly Skin, week of Nov 24: $6,412.80 in final sales from creators"
- Preheader: "Plus $4,105.60 still settling from the last 14 days of clicks."
- Heading: "Your week in creator sales"
- Figure label: "Final sales from creators, Nov 24 to Nov 30"
- Then the figure, the settling line and the window bar (as a table)
- "By placement": three rows
- "Top creator this week": "Sadie Quinn, $1,027.40"
- Button: "Open your dashboard"
- Foot:
  - The 14-day sentence
  - "You get this every week as part of the Haverly Skin team on AIC."
  - Link: "Change email reports"

### Monthly report
- Subject: "Haverly Skin, November: $24,180.55 in final sales from creators"
- Heading: "Your November in creator sales"
- Blocks: as weekly, but "Top creators" lists three rows
- Foot: as weekly, with "every month"

### Campaign invite (to a creator)
- Subject: "Northfield Naturals invited you to Spring reset"
- Preheader: "10% on ManyChat, 8% on link-in-bio and 6% on your Facebook bio button."
- Body: "Hi Imani, Northfield Naturals would like you on their Spring reset campaign. Accept the invite to get a tracking link for each placement you use."
- Then the three rate rows
- Button: "See the invite"
- Foot: the 14-day sentence

### Team invite (to a brand user)
- Subject: "You're invited to Haverly Skin on AIC"
- Body: "The AIC team set up Haverly Skin on AIC Creator Platform. Set a password to see your creators' sales, then connect your Amazon Ads account."
- Button: "Set your password"

### Password reset
- Subject: "Reset your AIC password"
- Body: "Someone asked to reset the password for this email. If it was you, set a new one below. If it wasn't, you can ignore this email."
- Button: "Set a new password"

### Discord message previews (settings)
- Sender name: "AIC"
- New application:
  - Title: "New creator application"
  - Lines: "Jade Okafor, @jadeokafor" / "Instagram 31.4K, TikTok 12.9K" / "Shares links in: ManyChat, link-in-bio"
  - Link: "Review in AIC"
- Onboarding step:
  - "Imani Brooks chose placements for Spring reset, Northfield Naturals: ManyChat, link-in-bio, Facebook bio button."
  - Link: "Open creator"

---

## Alt text (every image slot)
- Where a creator's name is shown right beside the photo (avatars in tables, leaderboards, the proof strip, profiles, the top bar), alt is empty ("") so screen readers don't hear the name twice.
- Where the photo stands alone, use the alt text below.
- The hero panel is aria-hidden and has its own screen-reader line, so its images take alt="".

| File | Used for | Alt when it stands alone |
|---|---|---|
| creators/creator-gimbal-grey.jpg (4:5) | Imani Brooks: hero creator card, login panel | "Imani Brooks smiling, holding a camera on a gimbal" |
| creators/creator-gimbal-grey-square.jpg | Imani Brooks: avatar, proof strip | "Imani Brooks smiling, holding a camera rig" |
| creators/creator-red-hair-beanie.jpg | Sadie Quinn | "Sadie Quinn in a blue beanie, taking a selfie at home" |
| creators/creator-hand-chin-teal.jpg | Marcus Webb | "Marcus Webb smiling, chin resting on his hand" |
| creators/creator-curls-outdoor.jpg | Ana Ferreira | "Ana Ferreira laughing in the sun" |
| creators/creator-glasses-green-tee.jpg | Theo Lindqvist | "Theo Lindqvist in glasses and a green T-shirt, smiling" |
| creators/creator-long-hair-park.jpg | Priya Raman | "Priya Raman smiling outdoors" |
| creators/creator-sunset-curls.jpg | Jade Okafor | "Jade Okafor smiling at sunset" |
| creators/creator-phone-call-cream.jpg | Lena Morales | "Lena Morales smiling on a phone call at home" |
| people/person-black-jacket.jpg | the brand user's top bar avatar | "" (it sits inside the "Your account" button) |
| products/product-amber-dropper.jpg | Vitamin C serum, Haverly Skin | "Amber glass dropper bottle of Vitamin C serum" |
| products/product-frosted-jar.jpg | Retinol night cream, Haverly Skin | "Frosted glass jar of Retinol night cream beside its box" |
| products/product-capsule-bottle.jpg | Magnesium capsules, Northfield Naturals (invite card) | "Bottle of Northfield Naturals magnesium capsules" |
| products/product-black-jar.jpg | Plant protein powder, Northfield Naturals | "Black tub of Northfield Naturals plant protein powder" |
| Footer background photo | decorative | "" |

Note: creator-long-hair-park.jpg and creator-sunglasses-on-head.jpg showed the same woman. Done by the Developer at the homepage build (2026-12-02, Varun's brief): Lena Morales now uses creator-phone-call-cream.jpg (a different person, Unsplash Licence) and the brand user's avatar uses people/person-black-jacket.jpg (a third face). creator-sunglasses-on-head.jpg is retired. The new Lena alt line is the Developer's; the copywriter may reword it. Small product thumbnails sit next to their product name, so they take alt="".

---

## New stand-ins added by this file (add to the swap list)
- Brand names for the admin's 10 brands, beside Haverly Skin and Northfield Naturals: Fernway Home, Copperleaf Kitchen, Hollow Creek Pets, Tidewell Fitness, Pipwell Baby, Juniper Row Hair, Briarleaf Tea, Cairnline Gear. Check that none is a real Amazon brand before the client sees them.
- Real-brand check (Developer, 2026-12-02, web searches): four stand-ins were renamed everywhere in this file. "Northbound Gear" is a real Canadian outdoor apparel brand, so it is now Cairnline Gear. "Stillwater Tea" matches Stillwater, a real tea brand from Stillwater Brands, so it is now Briarleaf Tea. "Marlowe Baby" is one word from Marlowe & Co, a real baby brand selling on Amazon, so it is now Pipwell Baby. "Lumen Skin" is one letter from Lumin (Lumin Skin), a real skincare brand, so it is now Haverly Skin. Searches found no brand under the other six names or the four new ones. design/handover.md and the prototype still say Lumen Skin; the site and this file are current.
- Product names: Retinol night cream (Haverly Skin), Magnesium capsules and Plant protein powder (Northfield Naturals).
- Spring reset invite rates: Link-in-bio 8%, Facebook bio button 6%. ManyChat 10% was already in the prototype.
- Statement lines: October (adds up to $1,186.40) and November (adds up to $1,206.80). They agree with the prototype's totals.
- Admin counts:
  - Applications 6, Campaigns 14, Tracking links 1,284
  - 9 October statements ready to lock, 2 brands not connected
  - November creator earnings still settling: $14,206.75
- Copperleaf Kitchen's failed sync at 8:12.
- Weekly email: $6,412.80 final, $4,105.60 settling, Sadie Quinn $1,027.40. Monthly email: $24,180.55.
- Jade Okafor's follower counts: Instagram 31.4K, TikTok 12.9K.
- Social platform list in the forms: Instagram, Facebook, TikTok, YouTube, Other.
- API key "Reporting key", created Nov 12.
- Copyright line "© 2026 AIC". The company's legal name is unknown.

## Changes the build must make to the prototype
1. The 14-day sentence: change "Attribution uses" to "Attribution data uses" on brand-overview.html and creator-overview.html (2b note 1).
2. index.html:
   - Replace the working hero headline and subline with the Hero copy above.
   - Replace the meta description and the OG description.
3. Hero thread bar markers: "Day 1, link tapped", "Day 3, purchase attributed", "Day 14, final", then Locked.
4. Creator overview placements foot: change it to "Each placement has its own commission rate."
5. Footer:
   - No email until the client sends one.
   - The "Company" column is dropped, and the columns are Product, Account and Legal.

## What I left out, and why
The client material doesn't cover these, so nothing on the page claims them:
- **Contact and company:**
  - No contact email, phone, address or social links.
  - No company story, founding year, team, location or legal entity.
  - No pricing or plans (subscription hooks are stated; the plans are not).
- **Proof:** no testimonials, reviews, client logos, awards or results. The only figures are app stand-ins and the counter strip, both on the swap list.
- **Payments:** in-platform creator payments are not included, so no screen says how or when a creator gets paid, only that statements are approved and locked.
- **Locking and refunds:**
  - No rule for when a statement locks, and nothing about what happens to a refund that arrives after a lock.
  - The lock dialog only says the statement becomes the month's record.
- **Review times:** no turnaround time for access requests or creator applications.
- **Account emails:** no approval or decline emails for applications. The offer only names Discord notifications for those.
- **Amazon setup:** no list of supported marketplaces, and no password rules.
- **Brand teams:** brand users can't invite teammates in the copy. The material only has the admin inviting brand users.
- **Features with no client description:**
  - "Share report" on the brand overview came from the design, not the client. I kept the label and a neutral toast.
  - Reconciliation, cohort analytics and subscription hooks are named in the offer but not described, so their screens use plain labels only.
- **Industry knowledge kept out of UI copy:**
  - The "last click" attribution line, as fix 4 ruled.
  - "Clicks never settle" is not stated anywhere. Its only trace is "Counted at the click", which is the AD's design label.
- **Lens:** the flows come from the chat and the agreed offer only. Lens and the Looms were not opened, so "comparable user experience" is still unchecked.

## Questions for the client
1. **Creator targets?** Do you set sales targets for your creators, for each creator, campaign or month? If you do, the top creators table can show whether each creator is above, on or below target. Until then, the form pills show sales up, level or down on the week before.
2. **Contact.** Which email, and phone if any, should the public pages show? Until then, the footer leads with Request access and Apply as a creator.
3. **Locking.**
   - When can a month's statement be locked, and who locks it?
   - What happens to a refund that arrives after a statement is locked?
   - Until then, the app says "Ready to lock after Dec 14" and never states a rule.
4. **Paying creators.** Payments happen outside the platform. How and when are creators paid? Is a payout email the right detail to collect at onboarding?
5. **Commission scope.**
   - Is a creator's rate set once, per brand or per campaign?
   - When a rate changes, does it apply to past sales or only to new ones?
6. **Counter strip.** Can AIC share real totals for creators onboarded, clicks, sales attributed and statements locked? If not, the strip comes out before launch.
7. **Creator faces.** Can real AIC creators, with their permission, replace the stock portraits and names in the creators section on Home?
8. **Social platforms.** Which platforms do your creators post on? The forms offer Instagram, Facebook, TikTok and YouTube for now.
9. **Applications.** How long does a review usually take? Should creators get an email when they're approved or declined?
10. **Reconciliation.** What should it check locked statements against: payments your finance team has sent, a bank export, or something else?
11. **Legal.** Please send your Terms and Privacy text, and the company's legal name for the copyright line. The current pages only describe what the platform does.
12. **Sync alerts.** Where should sync failure alerts go: email, Discord or both?
13. **Marketplaces.** Which Amazon marketplaces will your brands use at launch?
14. **Brand teams.** Can brand users invite their own teammates, or does the AIC team add everyone?

---

## Update 2026-12-03: checkpoint 2c, decision 4 (copy gaps)

Copywriter, 2026-12-03. Sources: build/checkpoint-2c-notes.md (decision 4), build/progress.md (open issues 3 and 5), this file, site/data/creators.json, and the strings as built in site/src/pages, site/src/partials and site/assets/global.js. Everything above this section stands unless a line here replaces it. Every name, figure and date below already exists in this file, creators.json or the brand leaderboard data in global.js. Nothing here sets a business rule: no lock timing, targets, rates or notification rules. The Lens and lens-staging links and the Loom videos were not opened.

### Home, the 14-day line: scrub hint
- Hint, one line under the caption row: "Point at or tap a day to see where this sale stands."
- Screen readers (aria-describedby on the bar group): "Use the arrow keys to move through the 14 days. The sale below updates as you go."
- Note: same pattern as the brand chart's "Point at a day to read it." It ends in a full stop because it is an instruction, not a display line.

### Strings confirmed or replaced
| String as built | Where | Verdict | Use |
|---|---|---|---|
| "2 units through ManyChat" | Hero sale card, under "Vitamin C serum" (index and the 390 menu glimpse) | Confirmed | "2 units through ManyChat". It matches the How it works crop ("Vitamin C serum, 2 units") and the ManyChat link the story follows. |
| "Day 14 of 14" | Home 14-day line, sale card, at rest and on the last segment, beside the Final pill | Confirmed | "Day n of 14" while scrubbing, "Day 14 of 14" with Final at the end. It agrees with the hero thread's "Day 14, final". The day buttons keep "Day n of 14" as their names. |
| "3,852 still settling" | Brand overview KPI tiles, Settling view | Confirmed | "3,852 still settling" (money tiles: "$19,870 still settling"). Final view keeps "+3,852 settling". |
| "$9,021 settling" | Placements rows, Settling view | Replaced | "$9,021 still settling", to match the tiles in the same view. Final view keeps "+$9,021 settling". |
| "$21,890 so far" | Placements rows and KPI tiles, Projected view | Replaced | "$21,890 reported so far". The KPI tiles take the same ending after their figure. In the same view the figure line says "Final so far: $28,346.25", which counts final sales only, so a bare "so far" read as two different numbers. "Reported so far" is the window bar's own wording. |
| Chart readout split | Brand overview chart head, hover and focus | Replaced, see below | |
| "Copy did not work here" | Share report toast (brand overview) | Replaced | "The link didn't copy. Copy it from your browser's address bar." |
| "Copy did not work here. Press and hold the link to copy it." | Copy a link sheet and link rows, status line | Replaced | "That didn't copy. Select the link and copy it yourself." Selecting covers press and hold on a phone and a mouse on a desktop. |

**Chart readout, as the head splits it**
- Title slot: the date, "Nov 24"
- Settling day, Final and Settling views:
  - Value: "$1,464.42"
  - Meta line 1: "so far, day 9 of 14"
  - Meta line 2: "about $1,690 projected"
  - Note: two meta lines so the 390 head breaks between the facts, not inside one.
- Settling day, Projected view: lead with the estimate, because this view rounds and says "about".
  - Value: "about $1,690"
  - Meta: "$1,464.42 so far, day 9 of 14"
- Final day: value "$1,522.08" and the Final pill. Confirmed as built.
- Clicks: value, then "counted at the click". Confirmed as built.
- Screen readers keep the one-line forms from the Overview section: "Nov 24: $1,464.42 so far, day 9 of 14, about $1,690 projected" and "Nov 12: $1,522.08, final".

### Top bar panels: shared
- Every panel closes on Esc, on a click outside, and with its close button (aria "Close").
- Panel titles: "Search", "Notifications", "Your account", "Date range". They are the accessible names; the visible title shows only on phones, where the panel opens as a sheet.
- Bell with unread items, aria: "Notifications, 2 new". Without: "Notifications".
- Note: no timestamps on notifications. None exist in the stand-in data, so items are grouped under "New" and "Earlier" instead.

### Brand overview: search panel
- Field label and placeholder: "Search creators, campaigns and links"
- Before typing:
  - Line: "Type a creator's name or handle, a campaign or a placement."
  - Group "Campaigns": "Winter glow", "18 creators, ends Dec 31" / "Holiday sets", "12 creators, ends Dec 24" / "Retinol launch", "8 creators, ends Jan 15"
  - Group "Top creators": "Imani Brooks", "@imanimakes" / "Sadie Quinn", "@sadiequinn" / "Marcus Webb", "@marcuswebb"
- While typing, three groups, each showing only when it has a match:
  - "Creators": name over @handle, from the 8 leaderboard creators (handles as in global.js: @imanimakes, @sadiequinn, @marcuswebb, @ana.ferreira, @theo.lindq, @priyaraman, @jadeokafor, @lenamorales). Opens brand-creators.html.
  - "Campaigns": name over its sidebar meta line. Opens brand-campaigns.html at the campaign.
  - "Tracking links": "Imani Brooks, ManyChat" over "Winter glow". A placement name typed alone ("ManyChat") lists that placement's links. Opens brand-links.html.
- Live region: "3 results" / "1 result"
- Foot hint: "Arrow keys to move, Enter to open"
- No match, for example after typing "retinol serum": "Nothing matches “retinol serum”." with the line "Search looks at creator names and handles, campaign names and tracking links."
- Note: the quoted words are whatever was typed.

### Brand overview: notifications panel
- Title: "Notifications". Action: "Mark all as read"
- New:
  1. "Imani Brooks joined Winter glow" / "Her ManyChat, link-in-bio and Facebook bio button links are live." Opens brand-creators.html.
  2. "Your weekly report is in" / "$6,412.80 in final sales from creators, Nov 24 to Nov 30. Top creator: Sadie Quinn, $1,027.40." Opens brand-reports.html.
- Earlier:
  3. "Haverly Skin is connected" / "Haverly Skin, seller, Amazon.com. Sales sync from Amazon on their own." Opens brand-settings.html.
- Unread, screen readers: "Unread"
- Empty, after "Mark all as read" clears the New group and nothing is left: "Nothing new"
- Note: every figure is an existing stand-in (hero creator card "Joined Winter glow", the weekly report email, onboarding "Haverly Skin is connected").

### Brand overview: account panel
- Head: the avatar, "Haverly Skin", "Brand"
- Rows:
  - "Amazon connection", opens brand-settings.html
  - "Team", opens brand-settings.html on the Team tab
  - "Email reports", opens brand-reports.html
  - (separator)
  - "Sign out", goes to sign-in.html
- Note: the head names the brand, not the person, because no brand user's name or email exists in the material. It goes on the swap list.

### Brand overview: date range panel
- Trigger keeps "Last 30 days". It becomes a button: aria "Date range, last 30 days".
- Options, each with its dates:
  - "Last 7 days", "Nov 26 to Dec 2"
  - "Last 14 days", "Nov 19 to Dec 2"
  - "Last 30 days", "Nov 3 to Dec 2" (selected)
- Foot line: "Days from Nov 19 on are still settling."
- When a range is picked:
  - The page head range, the trigger and the chart hint show the new dates ("Nov 26 to Dec 2. Point at a day to read it.").
  - The delta for screen readers follows the range: "up on the previous 7 days" / "down on the previous 14 days".
- Note: only ranges inside the 30 days of stand-in data are offered, so nothing shows figures that don't exist. If a range can't redraw the tiles and chart, leave it out rather than show it disabled.

### Creator home: notifications panel
- Title: "Notifications". Action: "Mark all as read"
- New:
  1. "Purchase attributed to your ManyChat link" / "Vitamin C serum, 2 units. $6.96 commission, settling, day 3 of 14." Opens creator-overview.html.
  2. "Northfield Naturals invited you" / "Spring reset: 10% on ManyChat, 8% on link-in-bio and 6% on your Facebook bio button." Opens invite.html.
- Earlier:
  3. "Your October statement is locked" / "$1,186.40, including a −$22.40 refund adjustment. Locked Nov 18." Opens creator-statements.html.
- Empty: "Nothing new"
- Note: all from existing stand-ins: the hero phone's purchase, the Spring reset invite email, and the October statement and its "Locked Nov 18" status line.

### Creator home: account panel
- Head: the avatar, "Imani Brooks", "@imanimakes"
- Rows:
  - "Your profile", opens creator-profile.html
  - "Payout details", opens creator-profile.html at "Payout details"
  - (separator)
  - "Sign out", goes to sign-in.html
- Note: the creator top bar has no search and no date range, so those two panels are brand only.

### Add to the swap list
- The brand user's name and email (the account panel shows the brand instead).
- Which events notify brands and creators in the app. The six items above are stand-ins built from existing data, not a list the client gave.
- The date range options (Last 7, 14 and 30 days).

### Questions for the client (added)
15. **In-app notifications.** The material names Discord messages and email reports, but not notifications inside AIC. Should brands and creators see them in the app, and for which events: invites, new purchases, reports, statements?
16. **Date ranges.** Which ranges should brands be able to pick, and can they set their own dates?

### What changed in this file
- Added: the scrub hint and its screen-reader line; the search, notifications, account and date range panels for the brand overview; the notifications and account panels for creator home; three swap list items; questions 15 and 16.
- Confirmed: "2 units through ManyChat", "Day 14 of 14", "3,852 still settling", the Final-day and clicks readouts.
- Replaced: "$9,021 settling" in the Settling view with "$9,021 still settling"; "$21,890 so far" with "$21,890 reported so far"; the chart readout split; both "Copy did not work here" strings.
- Left out: timestamps on notifications, a brand user's name, custom date ranges and any range beyond 30 days, because none of them exist in the material or the stand-in data.

---

## Update 2026-12-03 (2): stand-in data for the remaining screens

Copywriter, 2026-12-03. Sources: this file, brief.md (with Varun's answers), design/design-spec.md section 2b, build/checkpoint-2c-notes.md, site/data/creators.json, the brand overview and creator earnings blocks in site/assets/global.js, and the built strings in site/src. The Lens and lens-staging links and the Loom videos were not opened. No company, brand or person was searched for or visited.

Everything above stands unless a line here replaces it. This section is stand-in data only, with a few short UI lines where a gap asked for them. It sets no business rules: no lock timing, payout timing, rate rules, targets, review times or notification rules.

### How to read this section
- **Date basis.** Every table follows the top bar's range, Last 30 days (Nov 3 to Dec 2), unless the table says otherwise. Today in the app is Dec 2, 2026.
  - "Final sales" are from clicks Nov 3 to Nov 18, whose 14 days have closed.
  - "Settling" is from clicks Nov 19 to Dec 2.
  - Clicks are 30-day counts. They are counted at the click and never settle.
- **Purchases** are final purchases, as in the brand overview's Final view. For the eight leaderboard creators, purchases are worked out the way global.js does it: each placement's final sales divided by the AOV of 49.3, rounded, then added up.
- **Money.** Tables show dollars and cents. Tiles use the short form ("$238,616", "+$168,393 settling").
- **Avatars.**
  - Admin creators, applications, users and roles: initials for every row, including the eight creators who have portraits. Varun's answers (fix 3) say "initials only in dense 200 row tables".
  - Brand creators and the Winter glow creators tab: portraits for the eight in creators.json (as on the leaderboard), initials for everyone else.
  - The Invite creators dialog: portraits where one exists, initials otherwise.
  - Initials are the first letters of the first and last name ("IB").
- **Link strings** follow the built pattern.
  - Display: `amazon.com/dp/<ASIN>?maas=maas_adg_api_<number>_static_<a>_<b>`
  - Copy value: `https://www.amazon.com/dp/<ASIN>?maas=maas_adg_api_<number>_static_<a>_<b>&ref_=aa_maas&tag=maas`
  - Each campaign has its own ASIN and number (listed under Admin campaigns).
- **Names.** Every new person and campaign name was checked against my own knowledge only, with no web searches. None is, as far as I know, a real Amazon brand or a well-known person. Every email uses a `.example` domain, so nothing points at a real address:
  - Creators: `first.last@mail.example`
  - AIC staff: `name@aic.example`
  - Brand teams: `name@<brand>.example`

### Conflicts in the existing stand-ins, and how this section settles them
1. **Imani's 30-day figures don't agree across the brand and creator sides.**
   - Brand side (global.js leaderboard): 1,944 clicks, $3,321.88 final and $2,294.19 settling at Haverly Skin.
   - Creator side: her Winter glow links have 1,104 + 812 + 494 = 2,410 clicks, and her $784.50 commission at 12%, 10% and 8% needs $7,502.58 in sales.
   - No second campaign can close the gap. Her Facebook bio button figures on the creator side (494 clicks, $1,638.75 in sales) are lower than the leaderboard's (557 clicks, $1,737.84), while ManyChat and link-in-bio are higher.
   - The creator side is used on more screens (Home, Links, statements, the hero card), so it wins. Imani's leaderboard entry changes (change 1 below), and every table here uses the new figures.
   - Nothing else in global.js moves. She stays first on the leaderboard, and ManyChat is still her top placement, so her role line "ManyChat, Haverly Skin" holds.
2. **Jade Okafor can't be both an active creator and a pending applicant.**
   - She is on Haverly Skin's leaderboard with six weeks of sales, and on Home's proof strip with Northfield Naturals.
   - Yet this file also had her as a new applicant: the notification, the approve toast, the decline dialog and the Discord preview.
   - The leaderboard Jade is already built, and the applicant screens aren't, so the applicant gets a new name: **Celia Bramwell, @celia.bramwell**. She keeps Instagram 31.4K, TikTok 12.9K and ManyChat plus link-in-bio (change 2).
3. **Copperleaf Kitchen's sync times.**
   - The banner says the sync "failed at 8:12". The overview tile said "Last good sync at 8:12".
   - The failure stays at 8:12, and the last good sync becomes 7:12 (change 3).
4. **The November email total was below the overview.**
   - Haverly Skin's final sales from clicks Nov 3 to Nov 18 are already $28,346.25, so November's final sales can't be $24,180.55.
   - November final becomes $31,506.60: Nov 1 and Nov 2 ($3,160.35) plus Nov 3 to Nov 18. Settling becomes $18,227.08 (Nov 19 to Nov 30) (change 4).
5. **The admin window bar.** The brief for this run asked for 14 bars, Nov 19 to Dec 2, that add up to $14,206.75.
   - But the line under the figure says "$14,206.75 of it is still settling", and "it" is November.
   - Dec 1 and Dec 2 earnings belong to December. If the bars added up to $14,206.75, about $1,268 of December would be counted inside a November figure, and the Analytics monthly table would count it twice.
   - So: the 12 November bars (Nov 19 to Nov 30) add up to $14,206.75, and the Dec 1 and Dec 2 bars carry December's reported amounts on top.
   - If the Chief Officer prefers all 14 bars to add up to $14,206.75, the label has to change to "Creator earnings, last 30 days". Tell me and I'll redo the bars.
6. **The weekly email says "final" for a week that is still settling.** It reports "$6,412.80 in final sales, Nov 24 to Nov 30". On Dec 1, every click from that week is still inside its 14 days, so none of it can be final. Global.js also has $9,930.98 reported so far for those days, not $10,518.40.
   - I filled its rows to the existing totals as asked, and left the framing to the Chief Officer (question 20).
   - Two ways to fix it:
     - Keep the week and call it "reported so far".
     - Report the latest week that is fully final: Nov 10 to Nov 16, $12,848.91.
7. **Tracking links 1,284.** Links are made one per placement a creator picks, so 1,284 links need at least 428 creator and campaign pairs.
   - The campaign creator counts below add up to 432 pairs. Haverly Skin's 38 creators all use all three placements (38 × 3 = 114). A few creators at other brands use fewer, which brings the total to 1,284.
   - Brand creator counts overlap because many creators work with more than one brand. They add up to 414, against 196 distinct active creators who have a brand.
8. **The Home counter strip.**
   - "Statements locked 196" now matches the data: 19 in August, 38 in September and 139 in October.
   - "Clicks this month 182,406" matches the admin's 30-day clicks.
   - "Sales attributed $1,204,880" doesn't match: the Analytics months add up to $773,571.40 (change 5).

### Changes the build must make (this update)
1. **global.js, brand overview `CREATORS`.** Replace Imani's `fin`, `rep`, `proj` and `clk` with the values below. Keep `n`, `h`, `img` and `form`.
   `fin: { mc: 2364.16, lib: 1901.00, fb: 1230.00 }, rep: { mc: 986.67, lib: 612.00, fb: 408.75 }, proj: { mc: 1186.78, lib: 736.12, fb: 491.65 }, clk: { mc: 1104, lib: 812, fb: 494 }`
   - `fin` and `rep` come from her creator-side commission at 12%, 10% and 8%. For example, ManyChat: $402.10 ÷ 12% = $3,350.83, of which $118.40 ÷ 12% = $986.67 is settling.
   - `proj` uses the placements' own ratio of projected to settling, 1.202811 (PLACES).
2. **The applicant is Celia Bramwell.** Replace "Jade Okafor" with "Celia Bramwell" and "@jadeokafor" with "@celia.bramwell" in:
   - the admin notification "Celia Bramwell applied"
   - the toast "Celia Bramwell is approved."
   - the dialog "Decline Celia Bramwell's application?"
   - the Discord preview lines
   - Leave every other "Jade Okafor" (proof strip, leaderboard, search) as it is.
3. **Admin overview, Amazon sync tile, failed row.** Replace "Last good sync at 8:12" with "Failed at 8:12, last good sync 7:12".
4. **Monthly report email.**
   - Subject: "Haverly Skin, November: $31,506.60 in final sales from creators"
   - Preheader: "Plus $18,227.08 still settling from clicks since Nov 19."
   - The rows are in the Emails section below.
5. **Home counter strip, recommended.** Change "Sales attributed $1,204,880" to "Sales attributed $773,571" so it matches the app.
   - The strip stays on the swap list either way.
   - Also for the Chief Officer: on Dec 2, "this month" means December. The 182,406 is a 30-day count.
6. **Admin creators pager.** Replace "1 to 100 of 214" with "1 to 20 of 214" (page sizes below).
7. **Brand account panel head.** A brand user now exists, so replace the head "Haverly Skin", "Brand" with "Nathan Ellery", "Haverly Skin". The avatar stays people/person-black-jacket.jpg. This replaces the 2c update's note about the head.

### Page sizes and pager strings
The spec's tables use a 100-row page. I've set 20 rows a page: every row has to be written out as stand-in data, and a 100-row page would mean 100 rows or obvious repeats. Twenty rows at 50px is a screen and a bit, enough to show the table, its sorting and the pager working. "Previous" and "Next" stay as written. "Previous" is disabled on page 1.

| Table | Rows written | Default sort | Pager |
|---|---|---|---|
| Admin creators, All | 20 | Final sales, highest first | "1 to 20 of 214" |
| Admin creators, Active chip | the same 20 | Final sales, highest first | "1 to 20 of 199" |
| Admin creators, Invited chip | 9 | Name, A to Z | "1 to 9 of 9" |
| Admin creators, Applied chip | 6 | Applied, newest first | "1 to 6 of 6" |
| Admin tracking links | 20 | Created, newest first | "1 to 20 of 1,284" |
| Admin statements, October 2026 | 20 | Status (Approved, then Locked), then total, highest first | "1 to 20 of 148" |
| Admin statements, November 2026 | 20 | Total, highest first | "1 to 20 of 171" |
| Admin users and roles | 20 | Last active, most recent first | "1 to 20 of 226" |
| Brand creators | 20 | Final sales, highest first | "1 to 20 of 38" |
| Brand tracking links | 20 | Final sales, highest first | "1 to 20 of 114" |
| Winter glow, Tracking links tab | 20 | Final sales, highest first | "1 to 20 of 54" |
| Admin brands (10), campaigns (14), applications (10), Winter glow creators tab (18), reports (10), sync (10) | all | as listed | no pager, every row fits |

Note: with the newest-first sort, the first admin tracking links show $0.00 final sales. Those clicks are from Nov 19 on (still settling) or from campaigns that haven't started, so the zeros are correct.

---

### Admin: app chrome

**Account panel head**
- Avatar: initials "TB" on the avatar tile. There is no stock portrait for the admin, and using one would mean sourcing a new licensed photo.
- Name: "Talia Brennan"
- Line under it: "talia@aic.example"
- Rows as already written: "Your profile" / "Sign out"

**Brand switcher list** (after "All brands", before "Add brand"), A to Z: Briarleaf Tea, Cairnline Gear, Copperleaf Kitchen, Fernway Home, Haverly Skin, Hollow Creek Pets, Juniper Row Hair, Northfield Naturals, Pipwell Baby, Tidewell Fitness

**Search panel**
- Field label and placeholder (as written): "Search brands, creators, campaigns and links"
- Before typing:
  - Line: "Type a brand, a creator's name, handle or email, a campaign or a link."
  - Group "Brands":
    - "Haverly Skin", "Connected, 3 campaigns"
    - "Northfield Naturals", "Connected, 2 campaigns"
    - "Copperleaf Kitchen", "Failed, 2 campaigns"
  - Group "Creators":
    - "Imani Brooks", "@imanimakes"
    - "Rafe Donnelly", "@rafedonnelly"
    - "Sadie Quinn", "@sadiequinn"
- While typing, four groups, each shown only when it has a match:
  - "Brands": opens admin-brand.html
  - "Creators": matches name, handle or email; opens admin-creator.html
  - "Campaigns": name over its brand; opens admin-campaigns.html
  - "Tracking links": "Imani Brooks, ManyChat" over "Haverly Skin, Winter glow"; opens admin-links.html
- Live region and foot hint: as on the brand panel ("3 results", "Arrow keys to move, Enter to open")
- No match: "Nothing matches “…”." with the line "Search looks at brand names, creator names, handles and emails, campaign names and tracking links."

**Notifications panel** (bell aria: "Notifications, 2 new")

| Group | Title | Body | Opens |
|---|---|---|---|
| New | Celia Bramwell applied | Instagram 31.4K, TikTok 12.9K. Shares links in ManyChat and link-in-bio. | admin-applications.html |
| New | Copperleaf Kitchen's sync failed | Failed at 8:12. Figures are from the last good sync, at 7:12. | admin-sync.html |
| Earlier | 9 October statements are ready to lock | All 9 are approved, $4,418.25 in total. | admin-statements.html, October 2026, Approved chip |

- Derived: $4,418.25 is the nine Approved totals in the October statements table below.

**Date range**
- Same three options, dates and foot line as the brand panel: "Last 7 days, Nov 26 to Dec 2" / "Last 14 days, Nov 19 to Dec 2" / "Last 30 days, Nov 3 to Dec 2" (selected), then "Days from Nov 19 on are still settling."

### Admin: overview (admin-overview.html)

**Figure**
- Value: **$45,708.64**
- The existing line stands: "$14,206.75 of it is still settling. Ready to lock after Dec 14."
- Derived:
  - Final commission $24,051.89, from clicks Nov 1 to Nov 18 at the average rate the settling days imply (9.19%)
  - Plus settling commission $14,206.75 (Nov 19 to Nov 30)
  - Plus November retainers $7,450.00

**Window bar** (oldest first; day n of 14 counted from Dec 2 = day 1)

| Day | Day of 14 | Reported so far |
|---|---|---|
| Nov 19 | 14 | $1,151.98 |
| Nov 20 | 13 | $1,305.39 |
| Nov 21 | 12 | $1,418.40 |
| Nov 22 | 11 | $1,334.18 |
| Nov 23 | 10 | $1,242.93 |
| Nov 24 | 9 | $1,187.24 |
| Nov 25 | 8 | $1,215.93 |
| Nov 26 | 7 | $1,091.87 |
| Nov 27 | 6 | $1,111.22 |
| Nov 28 | 5 | $1,167.29 |
| Nov 29 | 4 | $1,047.12 |
| Nov 30 | 3 | $933.20 |
| Dec 1 | 2 | $715.77 |
| Dec 2 | 1 | $552.51 |

- Nov 19 to Nov 30 add up to $14,206.75. Dec 1 and Dec 2 ($1,268.28) are December's earnings (conflict 5).
- Readout example: "Nov 24, day 9 of 14: $1,187.24 reported so far"

**Strip**

| Tile | Value | Meta line |
|---|---|---|
| Sales | $238,616 | "+$168,393 settling" |
| Clicks | 182,406 | "Counted at the click" |
| Creators active | 199 | "of 214" |
| Items needing action | 18 | "Across 4 lists" |

- Sales is the brands table's final sales added up ($238,615.55), plus $168,392.80 settling (the campaigns' Settling column added up).
- Creators active is the Active chip.
- Items needing action: 6 + 9 + 2 + 1.

**Amazon sync tile** (4 rows, failures first, then the line under them)

| Brand | State | Line | Action |
|---|---|---|---|
| Copperleaf Kitchen | Failed pill | "Failed at 8:12, last good sync 7:12" | "Retry" |
| Haverly Skin | | "Synced 4 min ago" | |
| Northfield Naturals | | "Synced 4 min ago" | |
| Fernway Home | | "Synced 5 min ago" | |

- Line under the rows: "4 more brands, all synced". These are Hollow Creek Pets, Juniper Row Hair, Pipwell Baby and Tidewell Fitness.
- The two brands that aren't connected don't sync, so they show only in Needs action.

### Admin: brands (admin-brands.html)

| Brand | Marketplace | Amazon Ads | Campaigns | Creators | Final sales, 30 days | Last sync |
|---|---|---|---|---|---|---|
| Briarleaf Tea | Amazon.com | Not connected | 1 | 0 | $0.00 | Never |
| Cairnline Gear | Amazon.com | Invite sent | 0 | 0 | $0.00 | Never |
| Copperleaf Kitchen | Amazon.com | Failed | 2 | 71 | $38,264.90 | Today at 7:12 |
| Fernway Home | Amazon.com | Connected | 1 | 54 | $36,902.15 | 5 min ago |
| Haverly Skin | Amazon.com | Connected | 3 | 38 | $28,346.25 | 4 min ago |
| Hollow Creek Pets | Amazon.com | Connected | 1 | 52 | $33,175.60 | 6 min ago |
| Juniper Row Hair | Amazon.com | Connected | 2 | 55 | $27,830.45 | 7 min ago |
| Northfield Naturals | Amazon.com | Connected | 2 | 76 | $42,618.40 | 4 min ago |
| Pipwell Baby | Amazon.com | Connected | 1 | 47 | $31,477.80 | 8 min ago |
| Tidewell Fitness | Amazon.com | Connected | 1 | 21 | $0.00 | 9 min ago |

- Campaigns add up to 14. Final sales add up to $238,615.55.
- 2 brands haven't connected (Briarleaf Tea, Cairnline Gear). Copperleaf Kitchen is connected but failing.
- Tidewell Fitness shows $0.00 because its only campaign starts Jan 4.
- Every marketplace is Amazon.com until the client answers question 13.
- Per-brand clicks and settling, for anything that needs them:

| Brand | Clicks, 30 days | Settling |
|---|---|---|
| Copperleaf Kitchen | 29,577 | $26,481.35 |
| Fernway Home | 24,816 | $25,118.60 |
| Haverly Skin | 18,420 | $19,870.15 |
| Hollow Creek Pets | 27,093 | $23,940.10 |
| Juniper Row Hair | 22,688 | $20,712.30 |
| Northfield Naturals | 31,204 | $29,904.85 |
| Pipwell Baby | 28,608 | $22,365.45 |

- These add up to 182,406 clicks and $168,392.80 settling.

### Admin: brand detail, Haverly Skin (admin-brand.html)

**Team tab**

| Name | Email | Last active |
|---|---|---|
| Nathan Ellery | nathan@haverlyskin.example | 6 min ago |
| Joanna Pike | joanna@haverlyskin.example | Yesterday |
| Ravi Anand | ravi@haverlyskin.example | Nov 27 |

**Campaigns tab**: the same three rows as Brand campaigns below. Haverly Skin has no ended campaigns: its nav count is 3, and all three are live.

**API keys tab**

| Key | Created and used | Masked | Revealed |
|---|---|---|---|
| Haverly Skin, Reporting key | Created Nov 12, last used 2 days ago | aic_live_••••3f9a | aic_live_K7mQ2xVb9TrN4wLp3f9a |
| Haverly Skin, Spreadsheet sync | Created Nov 20, last used today | aic_live_••••c2e4 | aic_live_P3nX8cRt5HqZ1vYmc2e4 |

**Creators tab**: the Brand creators rows below. **Overview tab**: the brand overview figures as built. **Amazon connection tab**: as written ("Haverly Skin, seller, Amazon.com", "Last sync 4 min ago").

### Admin: creators (admin-creators.html)

**Chips**: All 214 / Active 199 / Invited 9 / Applied 6

**All, page 1** (avatars: initials)

| # | Creator | Handle | Email | Brands | Campaigns | Placements | Clicks | Final sales | Earned, November | Status |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | Imani Brooks | @imanimakes | imani.brooks@mail.example | Haverly Skin, Juniper Row Hair | Winter glow, Summer shine | ManyChat, Link-in-bio, Facebook bio button | 2,410 | $5,495.16 | $1,206.80 | Active |
| 2 | Rafe Donnelly | @rafedonnelly | rafe.donnelly@mail.example | Northfield Naturals | Morning routine, Spring reset | ManyChat, Link-in-bio, Facebook bio button | 2,604 | $4,218.35 | $1,045.20 | Active |
| 3 | Arjun Mehta | @arjuncooks | arjun.mehta@mail.example | Copperleaf Kitchen | Holiday baking, Cast iron basics | ManyChat, Link-in-bio | 2,981 | $3,987.60 | $611.40 | Active |
| 4 | Hugo Bellamy | @hugobellamy | hugo.bellamy@mail.example | Fernway Home | Cozy corners | Link-in-bio, Facebook bio button | 1,874 | $3,702.45 | $583.95 | Active |
| 5 | Theo Lindqvist | @theo.lindq | theo.lindqvist@mail.example | Haverly Skin, Northfield Naturals | Holiday sets, Morning routine | ManyChat, Link-in-bio, Facebook bio button | 2,056 | $3,556.96 | $467.35 | Active |
| 6 | Ana Ferreira | @ana.ferreira | ana.ferreira@mail.example | Haverly Skin, Northfield Naturals | Winter glow, Morning routine | ManyChat, Link-in-bio, Facebook bio button | 2,232 | $3,364.56 | $423.10 | Active |
| 7 | Zuri Banks | @zuricurls | zuri.banks@mail.example | Juniper Row Hair | Curl care | ManyChat, Link-in-bio, Facebook bio button | 1,532 | $3,128.90 | $489.30 | Active |
| 8 | Sam Whitlock | @samandmilo | sam.whitlock@mail.example | Hollow Creek Pets | Calm paws | ManyChat, Facebook bio button | 1,467 | $2,976.30 | $702.15 | Active |
| 9 | Sadie Quinn | @sadiequinn | sadie.quinn@mail.example | Haverly Skin | Winter glow | ManyChat, Link-in-bio, Facebook bio button | 1,733 | $2,893.05 | $456.90 | Active |
| 10 | Beth Calloway | @bethcalloway | beth.calloway@mail.example | Pipwell Baby | First foods | ManyChat, Link-in-bio, Facebook bio button | 1,618 | $2,744.15 | $431.80 | Active |
| 11 | Lottie Fraser | @lottiebakes | lottie.fraser@mail.example | Copperleaf Kitchen | Holiday baking, Cast iron basics | ManyChat | 1,402 | $2,612.80 | $398.25 | Active |
| 12 | Marcus Webb | @marcuswebb | marcus.webb@mail.example | Haverly Skin | Winter glow | ManyChat, Link-in-bio, Facebook bio button | 1,634 | $2,561.43 | $671.25 | Active |
| 13 | Lena Morales | @lenamorales | lena.morales@mail.example | Haverly Skin, Northfield Naturals | Holiday sets, Morning routine | ManyChat, Link-in-bio, Facebook bio button | 1,631 | $2,470.96 | $339.05 | Active |
| 14 | Jade Okafor | @jadeokafor | jade.okafor@mail.example | Haverly Skin, Northfield Naturals | Holiday sets, Morning routine | ManyChat, Link-in-bio, Facebook bio button | 1,711 | $2,457.67 | $343.60 | Active |
| 15 | Daisy Pemberton | @daisypemberton | daisy.pemberton@mail.example | Fernway Home | Cozy corners | Link-in-bio | 1,226 | $2,318.25 | $352.60 | Active |
| 16 | Maya Lund | @mayalund | maya.lund@mail.example | Hollow Creek Pets | Calm paws | ManyChat, Link-in-bio, Facebook bio button | 1,195 | $2,107.40 | $327.45 | Active |
| 17 | Niamh Corrigan | @niamhcorrigan | niamh.corrigan@mail.example | Northfield Naturals | Morning routine | ManyChat, Link-in-bio | 1,088 | $1,988.70 | $305.90 | Active |
| 18 | Celeste Marin | @celestemarin | celeste.marin@mail.example | Juniper Row Hair | Curl care | ManyChat, Link-in-bio | 974 | $1,846.35 | $286.15 | Active |
| 19 | Leah Sandoval | @leahsandoval | leah.sandoval@mail.example | Pipwell Baby | First foods | Link-in-bio, Facebook bio button | 1,021 | $1,752.90 | $268.40 | Active |
| 20 | Priya Raman | @priyaraman | priya.raman@mail.example | Haverly Skin | Winter glow | ManyChat, Link-in-bio, Facebook bio button | 1,101 | $1,687.85 | $240.70 | Active |

Where these figures come from:
- **Haverly Skin figures** are the global.js leaderboard values (Imani's after change 1).
- **Four creators also have Northfield Naturals figures added:**

| Creator | Northfield Naturals final sales | Northfield Naturals clicks |
|---|---|---|
| Theo Lindqvist | $1,642.75 | 958 |
| Ana Ferreira | $1,318.40 | 812 |
| Jade Okafor | $1,105.20 | 694 |
| Lena Morales | $1,226.85 | 731 |

- **Imani's Juniper Row Hair campaign** ended Sep 27, so it adds nothing to her 30 days.
- **Earned, November** is the creator's November statements added up (see Statements, November). Imani's is her statement total, $1,206.80. The others are stand-ins set at about 90% of 30-day commission at their rates, plus any retainer, which is Imani's own November-to-30-days ratio.
- The sheet has eight portraits, not nine: creators.json and global.js hold the same eight. The applicant is the ninth person in the existing data, and she has no portrait.

**Invited chip** (no placements yet, so that cell stays empty; clicks 0, final sales $0.00, earned $0.00)

| Creator | Handle | Email | Brands | Campaigns |
|---|---|---|---|---|
| Danny Cole | @dannycole | danny.cole@mail.example | Copperleaf Kitchen | Holiday baking |
| Hamid Qureshi | @hamidqureshi | hamid.qureshi@mail.example | Hollow Creek Pets | Calm paws |
| Kenji Mori | @kenjimori | kenji.mori@mail.example | Tidewell Fitness | Fresh start |
| Liv Sandberg | @livsandberg | liv.sandberg@mail.example | Fernway Home | Cozy corners |
| Marisol Vega | @marisolvega | marisol.vega@mail.example | Northfield Naturals | Spring reset |
| Ottilie Baines | @ottiliebaines | ottilie.baines@mail.example | Northfield Naturals | Spring reset |
| Ruth Adair | @ruthadair | ruth.adair@mail.example | Tidewell Fitness | Fresh start |
| Sofia Brandão | @sofiabrandao | sofia.brandao@mail.example | Juniper Row Hair | Curl care |
| Wes Tremaine | @westremaine | wes.tremaine@mail.example | Pipwell Baby | First foods |

**Applied chip**: the six applicants from Applications, with no brands or campaigns. The Placements cell shows what they applied with. Clicks 0, final sales $0.00, earned $0.00, status Applied. Their emails:

| Applicant | Email |
|---|---|
| Celia Bramwell | celia.bramwell@mail.example |
| Odette Lambert | odette.lambert@mail.example |
| Malik Haynes | malik.haynes@mail.example |
| Freya Holm | freya.holm@mail.example |
| Lucia Romero | lucia.romero@mail.example |
| Dara Whitfield | dara.whitfield@mail.example |

### Admin: creator detail, Imani Brooks (admin-creator.html)
- Card: portrait creators/creator-gimbal-grey-square.jpg, "Imani Brooks", "@imanimakes", Active pill
- Social accounts:

| Platform | Handle | Followers |
|---|---|---|
| Instagram | @imanimakes | 48.2K |
| TikTok | @imanimakes | 21.7K |
| Facebook | @imanimakes | 12.6K |

- 48.2K, the figure on the hero card, is her Instagram.
- Stat strip: "Clicks, 30 days" 2,410 / "Final sales, 30 days" $5,495.16 / "Earned, November" $1,206.80

**Links** (6; clicks are 30-day)

| Campaign | Placement | Rate | Clicks | Link | Created |
|---|---|---|---|---|---|
| Winter glow, Haverly Skin | ManyChat | 12% | 1,104 | amazon.com/dp/B0D7K2QW4L?maas=maas_adg_api_588124019_static_9_129 | Oct 6 |
| Winter glow, Haverly Skin | Link-in-bio | 10% | 812 | amazon.com/dp/B0D7K2QW4L?maas=maas_adg_api_588124019_static_9_131 | Oct 6 |
| Winter glow, Haverly Skin | Facebook bio button | 8% | 494 | amazon.com/dp/B0D7K2QW4L?maas=maas_adg_api_588124019_static_9_133 | Oct 6 |
| Summer shine, Juniper Row Hair | ManyChat | 12% | 0 | amazon.com/dp/B0CZ6LM4PE?maas=maas_adg_api_586230571_static_7_175 | Aug 3 |
| Summer shine, Juniper Row Hair | Link-in-bio | 10% | 0 | amazon.com/dp/B0CZ6LM4PE?maas=maas_adg_api_586230571_static_7_177 | Aug 3 |
| Summer shine, Juniper Row Hair | Facebook bio button | 8% | 0 | amazon.com/dp/B0CZ6LM4PE?maas=maas_adg_api_586230571_static_7_179 | Aug 3 |

- Summer shine ended Sep 27, so its links have no clicks in the last 30 days. This is why the creator nav lists only Winter glow while Links shows 6.

**Commission rules**: the existing rows (12%, 10%, 8%, $500.00).

**Statements**

| Month | Brand | Total | Status | Status line |
|---|---|---|---|---|
| November 2026 | Haverly Skin | $1,206.80 | Settling | Ready to lock after Dec 14 |
| October 2026 | Haverly Skin | $1,186.40 | Locked | Locked Nov 18 |
| September 2026 | Juniper Row Hair | $425.90 | Locked | Locked Oct 20 |
| August 2026 | Juniper Row Hair | $286.40 | Locked | Locked Sep 17 |

- The lines for September and August are under Creator statements below. Imani's retainer starts in October, so the Juniper Row Hair statements are commission only.

### Admin: applications (admin-applications.html)

**Chips**: New 4 / Under review 2 / Approved 3 / Declined 1. The nav's "Applications 6" counts New plus Under review.

| Creator | Handle | Social accounts | Placements | Applied | Waiting | Status | Anything else? |
|---|---|---|---|---|---|---|---|
| Celia Bramwell | @celia.bramwell | Instagram 31.4K, TikTok 12.9K | ManyChat, Link-in-bio | Dec 2 | Today | New | "Skincare for sensitive skin, mostly Reels. ManyChat sends my links when people comment." |
| Odette Lambert | @odette.lambert | Instagram 18.6K, Facebook 6.2K | Facebook bio button, Link-in-bio | Dec 1 | 1 day | New | "Home and kitchen finds, a new video most days. My link-in-bio page already lists my favourites." |
| Malik Haynes | @malikhaynes | TikTok 54.3K, Instagram 22.1K | Link-in-bio | Nov 30 | 2 days | New | "Gym and recovery gear. Happy to try ManyChat if a brand wants it." |
| Freya Holm | @freyaholm | Instagram 9.8K | ManyChat | Nov 29 | 3 days | New | "Baby and toddler routines. Small account, but my DMs are busy." |
| Lucia Romero | @luciaromero | Instagram 27.5K, YouTube 4.1K | ManyChat, Facebook bio button, Link-in-bio | Nov 26 | 6 days | Under review | "Curly hair care, in English and Spanish." |
| Dara Whitfield | @darawhitfield | Facebook 15.4K, Instagram 11.2K | Facebook bio button | Nov 24 | 8 days | Under review | "Dog training tips and gear reviews, mostly on my Facebook page." |
| Ruby Ashworth | @rubyashworth | Instagram 24.9K | ManyChat, Link-in-bio | Nov 18 | | Approved | "Tea and slow mornings." |
| Joel Brandt | @joelbrandt | YouTube 12.3K, Instagram 8.4K | Link-in-bio | Nov 16 | | Approved | "Camping and trail gear." |
| Anya Petrov | @anyapetrov | TikTok 38.7K | ManyChat | Nov 13 | | Approved | "Quick dinners under 30 minutes." |
| Gus Fairley | @gusfairley | Instagram 2.1K | Link-in-bio | Nov 20 | | Declined | "Just getting started." |

- Waiting counts from Dec 2. Its cell is empty on Approved and Declined rows, where the pill says enough.
- I set no urgency threshold for the text colour. That is a design call, not copy.
- New strings: "Today" and "1 day" follow the existing "3 days".

### Admin: campaigns (admin-campaigns.html)

**Chips**: Live 9 / Scheduled 2 / Ended 2 / Draft 1

| Campaign | Brand | Creators | Starts | Ends | Final sales | Settling | Status |
|---|---|---|---|---|---|---|---|
| Winter glow | Haverly Skin | 18 | Oct 6 | Dec 31 | $18,920.40 | $10,632.85 | Live |
| Holiday sets | Haverly Skin | 12 | Oct 20 | Dec 24 | $8,512.30 | $6,084.90 | Live |
| Retinol launch | Haverly Skin | 8 | Nov 17 | Jan 15 | $913.55 | $3,152.40 | Live |
| Morning routine | Northfield Naturals | 68 | Oct 13 | Dec 19 | $42,618.40 | $29,904.85 | Live |
| Spring reset | Northfield Naturals | 12 | Mar 2 | Apr 30 | $0.00 | $0.00 | Scheduled |
| Cozy corners | Fernway Home | 54 | Oct 27 | Dec 20 | $36,902.15 | $25,118.60 | Live |
| Holiday baking | Copperleaf Kitchen | 49 | Nov 6 | Dec 23 | $38,264.90 | $26,481.35 | Live |
| Cast iron basics | Copperleaf Kitchen | 31 | Sep 8 | Oct 31 | $0.00 | $0.00 | Ended |
| Calm paws | Hollow Creek Pets | 52 | Oct 20 | Jan 10 | $33,175.60 | $23,940.10 | Live |
| Curl care | Juniper Row Hair | 36 | Nov 3 | Jan 31 | $27,830.45 | $20,712.30 | Live |
| Summer shine | Juniper Row Hair | 24 | Aug 3 | Sep 27 | $0.00 | $0.00 | Ended |
| First foods | Pipwell Baby | 47 | Oct 14 | Jan 12 | $31,477.80 | $22,365.45 | Live |
| Fresh start | Tidewell Fitness | 21 | Jan 4 | Feb 28 | $0.00 | $0.00 | Scheduled |
| Winter blends | Briarleaf Tea | 0 | Jan 5 | Feb 27 | $0.00 | $0.00 | Draft |

- Final sales add up to $238,615.55, and Settling to $168,392.80.
- Ended, scheduled and draft campaigns show $0.00 because they had no clicks in the range.
- Creators add up to 432 (conflict 7).
- Haverly Skin's three campaigns split its 38 creators exactly: 18 + 12 + 8.

**Link strings by campaign** (for any link row)

| Campaign | ASIN | Number |
|---|---|---|
| Winter glow | B0D7K2QW4L | 588124019 |
| Holiday sets | B0DH7RX2NM | 588124207 |
| Retinol launch | B0DJ4TPZ8C | 588124366 |
| Spring reset | B0DM2HX7QA | 589902655 |
| First foods | B0DF5NW9KR | 589416082 |
| Fresh start | B0DK8VQ3TS | 590377412 |
| Summer shine | B0CZ6LM4PE | 586230571 |

**Invite creators dialog** ("Invite creators to Winter glow"). The list shows creators who aren't in Winter glow, each with their campaigns as the meta line:

| Creator | Handle | Meta line | Avatar | Picked |
|---|---|---|---|---|
| Rafe Donnelly | @rafedonnelly | Morning routine, Spring reset | initials | yes |
| Niamh Corrigan | @niamhcorrigan | Morning routine | initials | yes |
| Zuri Banks | @zuricurls | Curl care | initials | yes |
| Theo Lindqvist | @theo.lindq | Holiday sets, Morning routine | portrait | |
| Jade Okafor | @jadeokafor | Holiday sets, Morning routine | portrait | |
| Lena Morales | @lenamorales | Holiday sets, Morning routine | portrait | |
| Grace Mwangi | @gracemwangi | Holiday sets | initials | |
| Arjun Mehta | @arjuncooks | Holiday baking, Cast iron basics | initials | |

- Field values as shown:
  - ManyChat 12, Facebook bio button 8, Link-in-bio 10 (Imani's Winter glow rates)
  - Monthly retainer: empty
  - Message: "Winter glow runs to Dec 31. We'd love to have you on it."
- Button "Send 3 invites", then the toast "3 invites sent", as written.

### Admin: tracking links (admin-links.html)

| Link | Creator | Brand | Campaign | Placement | Clicks | Purchases | Final sales | Created |
|---|---|---|---|---|---|---|---|---|
| amazon.com/dp/B0DK8VQ3TS?maas=maas_adg_api_590377412_static_1_101 | Bree Kowalski | Tidewell Fitness | Fresh start | ManyChat | 0 | 0 | $0.00 | Dec 1 |
| amazon.com/dp/B0DK8VQ3TS?maas=maas_adg_api_590377412_static_1_103 | Bree Kowalski | Tidewell Fitness | Fresh start | Link-in-bio | 0 | 0 | $0.00 | Dec 1 |
| amazon.com/dp/B0DK8VQ3TS?maas=maas_adg_api_590377412_static_1_105 | Bree Kowalski | Tidewell Fitness | Fresh start | Facebook bio button | 0 | 0 | $0.00 | Dec 1 |
| amazon.com/dp/B0DM2HX7QA?maas=maas_adg_api_589902655_static_6_136 | Rafe Donnelly | Northfield Naturals | Spring reset | ManyChat | 0 | 0 | $0.00 | Nov 30 |
| amazon.com/dp/B0DM2HX7QA?maas=maas_adg_api_589902655_static_6_138 | Rafe Donnelly | Northfield Naturals | Spring reset | Link-in-bio | 0 | 0 | $0.00 | Nov 30 |
| amazon.com/dp/B0DM2HX7QA?maas=maas_adg_api_589902655_static_6_140 | Rafe Donnelly | Northfield Naturals | Spring reset | Facebook bio button | 0 | 0 | $0.00 | Nov 30 |
| amazon.com/dp/B0DK8VQ3TS?maas=maas_adg_api_590377412_static_2_107 | Omar Reyes | Tidewell Fitness | Fresh start | ManyChat | 0 | 0 | $0.00 | Nov 28 |
| amazon.com/dp/B0DK8VQ3TS?maas=maas_adg_api_590377412_static_2_109 | Omar Reyes | Tidewell Fitness | Fresh start | Link-in-bio | 0 | 0 | $0.00 | Nov 28 |
| amazon.com/dp/B0DF5NW9KR?maas=maas_adg_api_589416082_static_22_284 | Josie Kerr | Pipwell Baby | First foods | ManyChat | 142 | 0 | $0.00 | Nov 24 |
| amazon.com/dp/B0DF5NW9KR?maas=maas_adg_api_589416082_static_22_286 | Josie Kerr | Pipwell Baby | First foods | Link-in-bio | 88 | 0 | $0.00 | Nov 24 |
| amazon.com/dp/B0DF5NW9KR?maas=maas_adg_api_589416082_static_22_288 | Josie Kerr | Pipwell Baby | First foods | Facebook bio button | 51 | 0 | $0.00 | Nov 24 |
| amazon.com/dp/B0DJ4TPZ8C?maas=maas_adg_api_588124366_static_1_301 | Yara Haddad | Haverly Skin | Retinol launch | ManyChat | 206 | 2 | $118.40 | Nov 17 |
| amazon.com/dp/B0DJ4TPZ8C?maas=maas_adg_api_588124366_static_1_303 | Yara Haddad | Haverly Skin | Retinol launch | Link-in-bio | 118 | 1 | $61.75 | Nov 17 |
| amazon.com/dp/B0DJ4TPZ8C?maas=maas_adg_api_588124366_static_1_305 | Yara Haddad | Haverly Skin | Retinol launch | Facebook bio button | 74 | 1 | $34.45 | Nov 17 |
| amazon.com/dp/B0DJ4TPZ8C?maas=maas_adg_api_588124366_static_2_307 | Clara Voss | Haverly Skin | Retinol launch | ManyChat | 104 | 1 | $52.30 | Nov 17 |
| amazon.com/dp/B0DJ4TPZ8C?maas=maas_adg_api_588124366_static_2_309 | Clara Voss | Haverly Skin | Retinol launch | Link-in-bio | 162 | 2 | $88.60 | Nov 17 |
| amazon.com/dp/B0DJ4TPZ8C?maas=maas_adg_api_588124366_static_2_311 | Clara Voss | Haverly Skin | Retinol launch | Facebook bio button | 66 | 1 | $35.45 | Nov 17 |
| amazon.com/dp/B0DJ4TPZ8C?maas=maas_adg_api_588124366_static_3_313 | Amara Eze | Haverly Skin | Retinol launch | ManyChat | 158 | 2 | $84.10 | Nov 17 |
| amazon.com/dp/B0DJ4TPZ8C?maas=maas_adg_api_588124366_static_3_315 | Amara Eze | Haverly Skin | Retinol launch | Link-in-bio | 63 | 1 | $31.25 | Nov 17 |
| amazon.com/dp/B0DJ4TPZ8C?maas=maas_adg_api_588124366_static_3_317 | Amara Eze | Haverly Skin | Retinol launch | Facebook bio button | 50 | 1 | $26.55 | Nov 17 |

- Josie Kerr's links show $0.00 because every click is from Nov 24 on, so all of it is still settling.
- Rafe's Spring reset and the Fresh start links are for campaigns that haven't started.
- Yara Haddad, Clara Voss and Amara Eze's rows add up to their totals in the Haverly Skin roster below.

### Admin: commission rules (admin-commissions.html)

**Creator picker**: Imani Brooks (selected), Marcus Webb, Rafe Donnelly, Sadie Quinn, Sam Whitlock, Theo Lindqvist. A to Z after the selected creator.

| Creator | ManyChat | Link-in-bio | Facebook bio button | Monthly retainer | Summary line |
|---|---|---|---|---|---|
| Imani Brooks | 12% | 10% | 8% | $500.00 | as written |
| Sadie Quinn | 12% | 8% | 10% | $0.00 | "Sadie Quinn earns 12% of ManyChat sales, 8% of link-in-bio sales and 10% of Facebook bio button sales." |
| Marcus Webb | 10% | 12% | 6% | $250.00 | "Marcus Webb earns 10% of ManyChat sales, 12% of link-in-bio sales and 6% of Facebook bio button sales, plus a $250.00 monthly retainer." |
| Theo Lindqvist | 10% | 8% | 8% | $0.00 | "Theo Lindqvist earns 10% of ManyChat sales, 8% of link-in-bio sales and 8% of Facebook bio button sales." |
| Rafe Donnelly | 10% | 10% | 10% | $400.00 | "Rafe Donnelly earns 10% of ManyChat sales, 10% of link-in-bio sales and 10% of Facebook bio button sales, plus a $400.00 monthly retainer." |
| Sam Whitlock | 8% | 10% | 8% | $250.00 | "Sam Whitlock earns 8% of ManyChat sales, 10% of link-in-bio sales and 8% of Facebook bio button sales, plus a $250.00 monthly retainer." |

- These rates are stand-in field values, not rules. The retainers match the statements below.

### Admin: statements and payouts (admin-statements.html)

**Month select**: November 2026 / October 2026 (selected, as written) / September 2026 / August 2026
**Brand filter**: All brands, then the 10 brands A to Z, as in the brand switcher

**October 2026** (chips: Settling 0 / Final 0 / Approved 9 / Locked 139)

| Creator | Brand | Commission | Retainer | Adjustments | Total | Status |
|---|---|---|---|---|---|---|
| Rafe Donnelly | Northfield Naturals | $612.45 | $400.00 | $0.00 | $1,012.45 | Approved |
| Marcus Webb | Haverly Skin | $438.90 | $250.00 | −$15.80 | $673.10 | Approved |
| Sam Whitlock | Hollow Creek Pets | $318.75 | $250.00 | $0.00 | $568.75 | Approved |
| Arjun Mehta | Copperleaf Kitchen | $574.20 | $0.00 | −$31.50 | $542.70 | Approved |
| Sadie Quinn | Haverly Skin | $512.35 | $0.00 | $0.00 | $512.35 | Approved |
| Lottie Fraser | Copperleaf Kitchen | $366.85 | $0.00 | $0.00 | $366.85 | Approved |
| Beth Calloway | Pipwell Baby | $341.10 | $0.00 | −$12.95 | $328.15 | Approved |
| Niamh Corrigan | Northfield Naturals | $284.30 | $0.00 | $0.00 | $284.30 | Approved |
| Hugo Bellamy | Fernway Home | $129.60 | $0.00 | $0.00 | $129.60 | Approved |
| Imani Brooks | Haverly Skin | $708.80 | $500.00 | −$22.40 | $1,186.40 | Locked |
| Maya Lund | Hollow Creek Pets | $92.75 | $250.00 | $0.00 | $342.75 | Locked |
| Ana Ferreira | Haverly Skin | $312.90 | $0.00 | $0.00 | $312.90 | Locked |
| Pia Lorenz | Northfield Naturals | $268.70 | $0.00 | $0.00 | $268.70 | Locked |
| Leah Sandoval | Pipwell Baby | $263.90 | $0.00 | $0.00 | $263.90 | Locked |
| Jonas Ek | Hollow Creek Pets | $261.15 | $0.00 | −$6.80 | $254.35 | Locked |
| Carys Llewellyn | Pipwell Baby | $247.10 | $0.00 | $0.00 | $247.10 | Locked |
| Priya Raman | Haverly Skin | $251.80 | $0.00 | −$9.60 | $242.20 | Locked |
| Ben Adeyemi | Copperleaf Kitchen | $239.80 | $0.00 | $0.00 | $239.80 | Locked |
| Theo Lindqvist | Northfield Naturals | $236.45 | $0.00 | $0.00 | $236.45 | Locked |
| Ana Ferreira | Northfield Naturals | $228.15 | $0.00 | $0.00 | $228.15 | Locked |

- The nine Approved rows add up to $4,418.25. These are "9 October statements ready to lock".
- Imani's row is her statement sheet: $352.60 + $238.90 + $117.30 = $708.80 commission.
- Juniper Row Hair and Tidewell Fitness have no October statements, because neither had a campaign running in October.
- 148 statements in all.

**November 2026** (chips: Settling 171 / Final 0 / Approved 0 / Locked 0). Every row has the Settling pill. Lock shows "Ready to lock after Dec 14", as written.

| Creator | Brand | Commission | Retainer | Adjustments | Total |
|---|---|---|---|---|---|
| Imani Brooks | Haverly Skin | $706.80 | $500.00 | $0.00 | $1,206.80 |
| Rafe Donnelly | Northfield Naturals | $645.20 | $400.00 | $0.00 | $1,045.20 |
| Sam Whitlock | Hollow Creek Pets | $452.15 | $250.00 | $0.00 | $702.15 |
| Marcus Webb | Haverly Skin | $421.25 | $250.00 | $0.00 | $671.25 |
| Arjun Mehta | Copperleaf Kitchen | $611.40 | $0.00 | $0.00 | $611.40 |
| Hugo Bellamy | Fernway Home | $583.95 | $0.00 | $0.00 | $583.95 |
| Zuri Banks | Juniper Row Hair | $489.30 | $0.00 | $0.00 | $489.30 |
| Sadie Quinn | Haverly Skin | $456.90 | $0.00 | $0.00 | $456.90 |
| Beth Calloway | Pipwell Baby | $431.80 | $0.00 | $0.00 | $431.80 |
| Lottie Fraser | Copperleaf Kitchen | $398.25 | $0.00 | $0.00 | $398.25 |
| Daisy Pemberton | Fernway Home | $352.60 | $0.00 | $0.00 | $352.60 |
| Maya Lund | Hollow Creek Pets | $77.45 | $250.00 | $0.00 | $327.45 |
| Niamh Corrigan | Northfield Naturals | $305.90 | $0.00 | $0.00 | $305.90 |
| Celeste Marin | Juniper Row Hair | $286.15 | $0.00 | $0.00 | $286.15 |
| Leah Sandoval | Pipwell Baby | $268.40 | $0.00 | $0.00 | $268.40 |
| Theo Lindqvist | Haverly Skin | $248.60 | $0.00 | $0.00 | $248.60 |
| Priya Raman | Haverly Skin | $240.70 | $0.00 | $0.00 | $240.70 |
| Theo Lindqvist | Northfield Naturals | $218.75 | $0.00 | $0.00 | $218.75 |
| Ana Ferreira | Haverly Skin | $214.40 | $0.00 | $0.00 | $214.40 |
| Jade Okafor | Haverly Skin | $210.70 | $0.00 | $0.00 | $210.70 |

- Imani's row is her November sheet ($360.10 + $223.50 + $123.20 = $706.80).
- Creators with two brands split their "Earned, November":
  - Theo: $248.60 + $218.75 = $467.35
  - Ana: $214.40 + $208.70 = $423.10
  - Jade: $210.70 + $132.90 = $343.60
  - Lena: $192.15 + $146.90 = $339.05
- All 171 November statements add up to the overview figure, $45,708.64.

**Reconciliation tab**

| Month | Statements | Locked total | Paid out | Difference |
|---|---|---|---|---|
| October 2026 | 139 of 148 locked | $20,486.15 | $18,014.30 | $2,471.85 |
| September 2026 | 38 of 38 locked | $9,842.15 | $9,842.15 | $0.00 |
| August 2026 | 19 of 19 locked | $4,106.90 | $4,106.90 | $0.00 |

- November has no row until its statements lock.
- 139 + 38 + 19 = 196, the counter strip's "Statements locked".
- What "Paid out" is checked against is still question 10.

### Admin: reports (admin-reports.html)

| Brand | Weekly | Monthly | Recipients |
|---|---|---|---|
| Briarleaf Tea | Off | Off | 1 recipient |
| Cairnline Gear | Off | Off | 0 recipients |
| Copperleaf Kitchen | On | On | 2 recipients |
| Fernway Home | On | Off | 2 recipients |
| Haverly Skin | On | On | 3 recipients |
| Hollow Creek Pets | Off | On | 1 recipient |
| Juniper Row Hair | On | On | 1 recipient |
| Northfield Naturals | On | On | 2 recipients |
| Pipwell Baby | On | On | 1 recipient |
| Tidewell Fitness | Off | Off | 1 recipient |

- Recipients are each brand's users in Users and roles. Cairnline Gear's user hasn't accepted the invite yet.

### Admin: analytics (admin-analytics.html)

**Trends, weekly, all brands.** Weeks run Tuesday to Monday, matching the weekly email's "Nov 24 to Nov 30".
- Creator earnings here is commission by click date. Retainers are monthly, so they only appear in the monthly table.
- The week Dec 1 to Dec 7 has only two days so far, so it is left out.

| Week | Sales | Clicks | Creator earnings | Style |
|---|---|---|---|---|
| Sep 8 to Sep 14 | $18,406.30 | 8,214 | $1,691.54 | Final |
| Sep 15 to Sep 21 | $21,912.85 | 9,802 | $2,013.79 | Final |
| Sep 22 to Sep 28 | $24,380.10 | 10,946 | $2,240.53 | Final |
| Sep 29 to Oct 5 | $19,875.45 | 8,870 | $1,826.55 | Final |
| Oct 6 to Oct 12 | $31,240.70 | 13,905 | $2,871.02 | Final |
| Oct 13 to Oct 19 | $47,615.20 | 21,240 | $4,375.84 | Final |
| Oct 20 to Oct 26 | $63,980.55 | 28,617 | $5,879.81 | Final |
| Oct 27 to Nov 2 | $78,412.90 | 34,982 | $7,206.15 | Final |
| Nov 3 to Nov 9 | $101,840.25 | 40,118 | $9,359.12 | Final |
| Nov 10 to Nov 16 | $106,912.60 | 42,236 | $9,825.27 | Final |
| Nov 17 to Nov 23 | $100,078.10, of it $70,215.40 settling | 43,905 | $9,197.26, of it $6,452.88 settling | Partly settling, from Nov 19 |
| Nov 24 to Nov 30 | $84,371.65 | 43,602 | $7,753.87 | Settling |

- Clicks take the Final style throughout, because they are counted at the click.
- Checks:
  - Nov 3 to Nov 18 final sales add up to $238,615.55.
  - Settling sales from Nov 19 on add up to $168,392.80, with Dec 1 and Dec 2 at $13,805.75.
  - Clicks Nov 3 to Dec 2 add up to 182,406, with Dec 1 and Dec 2 at 12,545.
  - Earnings use the 9.19% average rate from the window bar.

**Trends, monthly, all brands.** There are five months, not six, because the first statements are August's.

| Month | Sales | Clicks | Creator earnings | Style |
|---|---|---|---|---|
| Aug 2026 | $44,688.80 | 19,812 | $4,106.90 | Final |
| Sep 2026 | $86,428.15 | 38,646 | $9,842.15 | Final |
| Oct 2026 | $212,343.60 | 94,854 | $24,904.40 | Final |
| Nov 2026 | $416,305.10, of it $154,587.05 settling | 180,087 | $45,708.64, of it $14,206.75 settling | Partly settling |
| Dec 1 to Dec 2 | $13,805.75 | 12,545 | $1,268.28 | Settling |

- Monthly creator earnings are statement totals: commission, retainers and adjustments.
- October's $24,904.40 is the $20,486.15 locked plus the $4,418.25 approved.

**Cohorts** (sales by month since joining; Month 1 is the month they joined)

| Joined | Creators | Month 1 | Month 2 | Month 3 | Month 4 | Month 5 | Month 6 |
|---|---|---|---|---|---|---|---|
| Aug 2026 | 31 | $44,688.80 | $49,806.35 | $58,412.90 | $81,640.25 (settling) | $2,704.10 (settling) | |
| Sep 2026 | 38 | $36,621.80 | $62,975.40 | $98,330.55 (settling) | $3,251.40 (settling) | | |
| Oct 2026 | 74 | $90,955.30 | $171,206.85 (settling) | $5,612.85 (settling) | | | |
| Nov 2026 | 56 | $65,127.45 (settling) | $2,237.40 (settling) | | | | |

- Dotted style: every November cell (partly settling) and every December cell (all settling).
- Empty cells are months that haven't happened yet.
- The columns for each calendar month add up to the monthly table: Sep $86,428.15, Oct $212,343.60, Nov $416,305.10, Dec $13,805.75.
- The creators add up to 199, the Active count.

### Admin: users and roles (admin-users.html)

| Name | Email | Role | Brand | Last active | Status |
|---|---|---|---|---|---|
| Talia Brennan | talia@aic.example | Admin | All brands | Just now | Active |
| Nathan Ellery | nathan@haverlyskin.example | Brand | Haverly Skin | 6 min ago | Active |
| Imani Brooks | imani.brooks@mail.example | Creator | Haverly Skin, Juniper Row Hair | 18 min ago | Active |
| Owen Marchetti | owen@aic.example | Admin | All brands | 25 min ago | Active |
| Rafe Donnelly | rafe.donnelly@mail.example | Creator | Northfield Naturals | 41 min ago | Active |
| Helen Marsh | helen@northfieldnaturals.example | Brand | Northfield Naturals | 1 hour ago | Active |
| Sadie Quinn | sadie.quinn@mail.example | Creator | Haverly Skin | 1 hour ago | Active |
| Isabel Moreau | isabel@copperleafkitchen.example | Brand | Copperleaf Kitchen | 2 hours ago | Active |
| Lydia Sato | lydia@aic.example | Admin | All brands | 3 hours ago | Active |
| Ama Boateng | ama@fernwayhome.example | Brand | Fernway Home | 3 hours ago | Active |
| Arjun Mehta | arjun.mehta@mail.example | Creator | Copperleaf Kitchen | 4 hours ago | Active |
| Kara Holt | kara@hollowcreekpets.example | Brand | Hollow Creek Pets | 5 hours ago | Active |
| Joanna Pike | joanna@haverlyskin.example | Brand | Haverly Skin | Yesterday | Active |
| Elise Navarro | elise@pipwellbaby.example | Brand | Pipwell Baby | Yesterday | Active |
| Simone Clarke | simone@juniperrowhair.example | Brand | Juniper Row Hair | Yesterday | Active |
| Pete Lindgren | pete@northfieldnaturals.example | Brand | Northfield Naturals | Nov 30 | Active |
| Tom Ashcroft | tom@copperleafkitchen.example | Brand | Copperleaf Kitchen | Nov 29 | Active |
| Jonah Reid | jonah@tidewellfitness.example | Brand | Tidewell Fitness | Nov 28 | Active |
| Ravi Anand | ravi@haverlyskin.example | Brand | Haverly Skin | Nov 27 | Active |
| Chris Dunmore | chris@fernwayhome.example | Brand | Fernway Home | Nov 25 | Active |

- Later pages hold two more brand users:
  - Felix Hargreaves, felix@briarleaftea.example, Briarleaf Tea, Nov 19, Active
  - Erik Solberg, erik@cairnlinegear.example, Cairnline Gear, never active, Invited
- The total is 226: 3 admins, 15 brand users, 199 active creators and 9 invited creators.
- For admins, the Brand cell reads "All brands". For creators, it lists their brands.

### Admin: sync monitoring (admin-sync.html)

| Brand | Last good sync | Status | Message |
|---|---|---|---|
| Copperleaf Kitchen | Today at 7:12 | Failed | Amazon didn't accept the connection. Ask the brand to reconnect Amazon Ads. |
| Briarleaf Tea | Never | Not connected | The brand hasn't connected Amazon Ads yet. |
| Cairnline Gear | Never | Invite sent | The brand user hasn't accepted the invite yet. |
| Haverly Skin | 4 min ago | Connected | |
| Northfield Naturals | 4 min ago | Connected | |
| Fernway Home | 5 min ago | Connected | |
| Hollow Creek Pets | 6 min ago | Connected | |
| Juniper Row Hair | 7 min ago | Connected | |
| Pipwell Baby | 8 min ago | Connected | |
| Tidewell Fitness | 9 min ago | Connected | |

- "Retry now" sits on the Copperleaf Kitchen row only.
- The two new messages are short, in the voice of the existing failed-row message.
- Alerts: "Email me when a brand's sync fails" is on. Recipients: talia@aic.example, owen@aic.example. Where alerts should go is still question 12.

### Admin: settings (admin-settings.html)

**Amazon Ads API**: status "Approved"

**Discord**
- Webhook URL: https://discord.example/api/webhooks/1309427716/aic-creator-alerts
- Both toggles are on.

**API keys** (all brands)

| Key | Created and used | Masked | Revealed |
|---|---|---|---|
| Haverly Skin, Reporting key | Created Nov 12, last used 2 days ago | aic_live_••••3f9a | aic_live_K7mQ2xVb9TrN4wLp3f9a |
| Haverly Skin, Spreadsheet sync | Created Nov 20, last used today | aic_live_••••c2e4 | aic_live_P3nX8cRt5HqZ1vYmc2e4 |
| Northfield Naturals, Warehouse sync | Created Oct 28, last used today | aic_live_••••b71c | aic_live_W9dF4kLs2NpB6xQtb71c |
| Fernway Home, Reporting key | Created Nov 3, last used 5 days ago | aic_live_••••08de | aic_live_T2hJ7vMq8RcX5nKw08de |
| Pipwell Baby, Reporting key | Created Nov 25, not used yet | aic_live_••••5a17 | aic_live_M6bY3pWz9LsD4qHr5a17 |

**White-label** (fields as they stand)
- Product name: "AIC Creator Platform"
- Short name: "AIC"
- Logo: "aic-mark-512.png", with the mark tile and the typeset "AIC" in the preview
- Main colour: #0E1752
- Accent colour: #1093FF
- The two colours are the rebranded tokens --c-deep (light scope) and --c-accent in design/tokens.css. If the tokens change again, these fields follow them.

**Subscriptions**: Endpoint URL https://billing.aic.example/hooks/subscriptions

---

### Brand: campaigns (brand-campaigns.html)

| Campaign | Creators | Dates | Final sales | Settling | Status |
|---|---|---|---|---|---|
| Winter glow | 18 | Oct 6 to Dec 31 | $18,920.40 | $10,632.85 | Live |
| Holiday sets | 12 | Oct 20 to Dec 24 | $8,512.30 | $6,084.90 | Live |
| Retinol launch | 8 | Nov 17 to Jan 15 | $913.55 | $3,152.40 | Live |

- These add up to the overview: $28,346.25 final and $19,870.15 settling.
- Winter glow and Holiday sets start before Oct 22, which is why the eight leaderboard creators have six weeks of form. Retinol launch has only two final days.

**Winter glow detail**
- Meta line (as written): "18 creators, ends Dec 31"
- Figure, per view:

| View | Figure | Line under it |
|---|---|---|
| Final | $18,920.40 | "$10,632.85 more is still settling from clicks in the last 14 days." |
| Settling | $29,553.25 | "$10,632.85 of it is still settling from clicks in the last 14 days." |
| Projected | about $31,710 | "An estimate. Final so far: $18,920.40." |

- Projected is the final sales plus settling × 1.202811, the placements' own ratio.

**Creators tab** (all 18, no pager; portraits for the five leaderboard creators). Form is global.js encoding, oldest week first: 1 up, 0 level, -1 down.

| Creator | Handle | Placements | Clicks | Purchases | Final sales | Settling | Form |
|---|---|---|---|---|---|---|---|
| Imani Brooks | @imanimakes | all three | 2,410 | 112 | $5,495.16 | $2,007.42 | [0, 0, 1, -1, 1, 1] |
| Sadie Quinn | @sadiequinn | all three | 1,733 | 58 | $2,893.05 | $2,049.66 | [1, 0, 1, 1, 1, 0] |
| Marcus Webb | @marcuswebb | all three | 1,634 | 52 | $2,561.43 | $1,837.77 | [1, 1, 0, -1, 0, 1] |
| Ana Ferreira | @ana.ferreira | all three | 1,420 | 42 | $2,046.16 | $1,561.20 | [1, 0, 0, -1, 1, 0] |
| Priya Raman | @priyaraman | all three | 1,101 | 34 | $1,687.85 | $1,284.09 | [1, 1, 1, -1, 1, -1] |
| Hollis Grant | @hollisgrant | all three | 468 | 14 | $712.40 | $318.20 | [1, 0, -1, 1, 1, 0] |
| Mei Tanaka | @meitanaka | all three | 402 | 11 | $598.15 | $271.45 | [0, -1, 1, 0, 1, 1] |
| Callie Ross | @callieross | all three | 351 | 10 | $503.90 | $226.80 | [-1, 1, 0, 1, 0, 1] |
| Dev Malhotra | @devmakesup | all three | 312 | 9 | $446.25 | $198.35 | [1, -1, 0, 0, 1, 1] |
| Esme Calder | @esme.calder | all three | 276 | 8 | $389.60 | $172.10 | [1, 0, 0, -1, 1, -1] |
| Tobi Adebayo | @tobiadebayo | all three | 238 | 7 | $331.75 | $151.60 | [-1, 0, 1, 0, 1, 0] |
| Wren Hadley | @wrenhadley | all three | 211 | 5 | $288.40 | $129.85 | [1, 0, 0, 1, -1, 0] |
| Louisa Park | @louisapark | all three | 182 | 5 | $247.85 | $110.40 | [0, 1, -1, 0, 1, 1] |
| Farah Siddiqui | @farahskin | all three | 158 | 4 | $214.30 | $96.75 | [1, -1, 1, 0, 0, 1] |
| June Okoro | @juneokoro | all three | 129 | 3 | $176.95 | $80.30 | [0, 0, 1, -1, 1, 0] |
| Bea Lindholm | @bealindholm | all three | 101 | 3 | $139.20 | $62.15 | [-1, 1, 0, 1, 0, -1] |
| Carmen Vidal | @carmen.vidal | all three | 78 | 2 | $102.55 | $45.90 | [0, -1, 0, 1, 1, 0] |
| Nell Ashby | @nellashby | all three | 58 | 1 | $85.45 | $28.86 | [1, 0, -1, 0, 0, 1] |

- Totals: 11,262 clicks, 380 purchases, $18,920.40 final, $10,632.85 settling.
- "All three" means ManyChat, Link-in-bio and Facebook bio button. Every Haverly Skin creator uses all three (114 links = 38 × 3), so show the three placement tiles in that cell.

**Placements tab**

| Placement | Clicks | Purchases | Final sales | Settling | Sales per click |
|---|---|---|---|---|---|
| ManyChat | 4,257 | 162 | $8,103.96 | $4,461.98 | $1.90 |
| Link-in-bio | 4,256 | 131 | $6,462.98 | $3,978.67 | $1.52 |
| Facebook bio button | 2,749 | 87 | $4,353.46 | $2,192.20 | $1.58 |

- Sales per click is final sales ÷ clicks, the basis the overview's foot line uses.

**Tracking links tab** ("1 to 20 of 54")

| Creator | Placement | Link | Clicks | Purchases | Final sales |
|---|---|---|---|---|---|
| Imani Brooks | ManyChat | amazon.com/dp/B0D7K2QW4L?maas=maas_adg_api_588124019_static_9_129 | 1,104 | 48 | $2,364.16 |
| Imani Brooks | Link-in-bio | amazon.com/dp/B0D7K2QW4L?maas=maas_adg_api_588124019_static_9_131 | 812 | 39 | $1,901.00 |
| Marcus Webb | Link-in-bio | amazon.com/dp/B0D7K2QW4L?maas=maas_adg_api_588124019_static_6_118 | 693 | 25 | $1,241.41 |
| Imani Brooks | Facebook bio button | amazon.com/dp/B0D7K2QW4L?maas=maas_adg_api_588124019_static_9_133 | 494 | 25 | $1,230.00 |
| Sadie Quinn | ManyChat | amazon.com/dp/B0D7K2QW4L?maas=maas_adg_api_588124019_static_4_104 | 745 | 23 | $1,127.41 |
| Marcus Webb | ManyChat | amazon.com/dp/B0D7K2QW4L?maas=maas_adg_api_588124019_static_6_116 | 807 | 22 | $1,089.00 |
| Sadie Quinn | Facebook bio button | amazon.com/dp/B0D7K2QW4L?maas=maas_adg_api_588124019_static_4_108 | 567 | 21 | $1,058.99 |
| Priya Raman | Link-in-bio | amazon.com/dp/B0D7K2QW4L?maas=maas_adg_api_588124019_static_7_124 | 501 | 17 | $834.89 |
| Ana Ferreira | ManyChat | amazon.com/dp/B0D7K2QW4L?maas=maas_adg_api_588124019_static_5_110 | 544 | 15 | $726.49 |
| Sadie Quinn | Link-in-bio | amazon.com/dp/B0D7K2QW4L?maas=maas_adg_api_588124019_static_4_106 | 421 | 14 | $706.65 |
| Priya Raman | ManyChat | amazon.com/dp/B0D7K2QW4L?maas=maas_adg_api_588124019_static_7_122 | 494 | 14 | $692.05 |
| Ana Ferreira | Link-in-bio | amazon.com/dp/B0D7K2QW4L?maas=maas_adg_api_588124019_static_5_112 | 430 | 14 | $670.63 |
| Ana Ferreira | Facebook bio button | amazon.com/dp/B0D7K2QW4L?maas=maas_adg_api_588124019_static_5_114 | 446 | 13 | $649.04 |
| Hollis Grant | ManyChat | amazon.com/dp/B0D7K2QW4L?maas=maas_adg_api_588124019_static_11_141 | 112 | 8 | $401.25 |
| Mei Tanaka | ManyChat | amazon.com/dp/B0D7K2QW4L?maas=maas_adg_api_588124019_static_12_147 | 84 | 6 | $318.60 |
| Callie Ross | ManyChat | amazon.com/dp/B0D7K2QW4L?maas=maas_adg_api_588124019_static_13_153 | 70 | 5 | $262.35 |
| Dev Malhotra | ManyChat | amazon.com/dp/B0D7K2QW4L?maas=maas_adg_api_588124019_static_14_159 | 70 | 5 | $251.80 |
| Marcus Webb | Facebook bio button | amazon.com/dp/B0D7K2QW4L?maas=maas_adg_api_588124019_static_6_120 | 134 | 5 | $231.02 |
| Hollis Grant | Link-in-bio | amazon.com/dp/B0D7K2QW4L?maas=maas_adg_api_588124019_static_11_143 | 212 | 4 | $214.80 |
| Mei Tanaka | Link-in-bio | amazon.com/dp/B0D7K2QW4L?maas=maas_adg_api_588124019_static_12_149 | 183 | 3 | $172.40 |

- The leaderboard creators' clicks and sales are their global.js values for each placement. Purchases are each placement's final sales ÷ 49.3, rounded.
- The next link would be Priya Raman's Facebook bio button, $160.91.

### Brand: creators (brand-creators.html)

Columns: Creator / Campaigns / Placements / Clicks / Purchases / Final sales / Settling / Form ("1 to 20 of 38"). Portraits for rows 1 to 8, initials after.

| # | Creator | Handle | Campaigns | Clicks | Purchases | Final sales | Settling | Form |
|---|---|---|---|---|---|---|---|---|
| 1 | Imani Brooks | @imanimakes | Winter glow | 2,410 | 112 | $5,495.16 | $2,007.42 | [0, 0, 1, -1, 1, 1] |
| 2 | Sadie Quinn | @sadiequinn | Winter glow | 1,733 | 58 | $2,893.05 | $2,049.66 | [1, 0, 1, 1, 1, 0] |
| 3 | Marcus Webb | @marcuswebb | Winter glow | 1,634 | 52 | $2,561.43 | $1,837.77 | [1, 1, 0, -1, 0, 1] |
| 4 | Ana Ferreira | @ana.ferreira | Winter glow | 1,420 | 42 | $2,046.16 | $1,561.20 | [1, 0, 0, -1, 1, 0] |
| 5 | Theo Lindqvist | @theo.lindq | Holiday sets | 1,098 | 39 | $1,914.21 | $1,261.57 | [-1, -1, 1, 1, 0, 1] |
| 6 | Priya Raman | @priyaraman | Winter glow | 1,101 | 34 | $1,687.85 | $1,284.09 | [1, 1, 1, -1, 1, -1] |
| 7 | Jade Okafor | @jadeokafor | Holiday sets | 1,017 | 27 | $1,352.47 | $988.57 | [-1, 1, -1, 1, 0, 0] |
| 8 | Lena Morales | @lenamorales | Holiday sets | 900 | 25 | $1,244.11 | $891.04 | [1, 0, 1, 1, 0, -1] |
| 9 | Grace Mwangi | @gracemwangi | Holiday sets | 452 | 18 | $884.20 | $598.40 | [0, 1, 1, 1, 0, 1] |
| 10 | Hollis Grant | @hollisgrant | Winter glow | 468 | 14 | $712.40 | $318.20 | [1, 0, -1, 1, 1, 0] |
| 11 | Iris Fenn | @irisfenn | Holiday sets | 371 | 15 | $702.65 | $481.25 | [1, 1, 0, 1, -1, 1] |
| 12 | Mei Tanaka | @meitanaka | Winter glow | 402 | 11 | $598.15 | $271.45 | [0, -1, 1, 0, 1, 1] |
| 13 | Femi Lawal | @femilawal | Holiday sets | 318 | 12 | $566.30 | $402.70 | [1, 0, 1, -1, 1, 0] |
| 14 | Callie Ross | @callieross | Winter glow | 351 | 10 | $503.90 | $226.80 | [-1, 1, 0, 1, 0, 1] |
| 15 | Sienna Doyle | @siennadoyle | Holiday sets | 274 | 11 | $471.85 | $341.15 | [0, 1, -1, 1, 1, -1] |
| 16 | Dev Malhotra | @devmakesup | Winter glow | 312 | 9 | $446.25 | $198.35 | [1, -1, 0, 0, 1, 1] |
| 17 | Rosa Nguyen | @rosanguyen | Holiday sets | 236 | 9 | $402.10 | $296.80 | [0, 0, 1, 1, -1, 1] |
| 18 | Esme Calder | @esme.calder | Winter glow | 276 | 8 | $389.60 | $172.10 | [1, 0, 0, -1, 1, -1] |
| 19 | Tobi Adebayo | @tobiadebayo | Winter glow | 238 | 7 | $331.75 | $151.60 | [-1, 0, 1, 0, 1, 0] |
| 20 | Hattie Lowe | @hattielowe | Holiday sets | 201 | 8 | $328.45 | $248.35 | [0, 1, 0, 1, 1, -1] |

- Placements: the three tiles on every row.
- Rows 1 to 8 are the global.js leaderboard figures, with Imani's after change 1.

**The rest of the 38, for search, sorting and the Holiday sets and Retinol launch totals** (not shown on page 1):

| Creator | Handle | Campaign | Clicks | Purchases | Final sales | Settling |
|---|---|---|---|---|---|---|
| Wren Hadley | @wrenhadley | Winter glow | 211 | 5 | $288.40 | $129.85 |
| Mara Quill | @maraquill | Holiday sets | 172 | 5 | $266.90 | $212.60 |
| Louisa Park | @louisapark | Winter glow | 182 | 5 | $247.85 | $110.40 |
| Yara Haddad | @yarahaddad | Retinol launch | 398 | 4 | $214.60 | $702.35 |
| Farah Siddiqui | @farahskin | Winter glow | 158 | 4 | $214.30 | $96.75 |
| Ines Duarte | @ines.duarte | Holiday sets | 158 | 4 | $210.75 | $189.05 |
| June Okoro | @juneokoro | Winter glow | 129 | 3 | $176.95 | $80.30 |
| Clara Voss | @claravoss | Retinol launch | 332 | 4 | $176.35 | $581.60 |
| Poppy Hart | @poppyhart | Holiday sets | 136 | 3 | $168.31 | $173.42 |
| Amara Eze | @amaraeze | Retinol launch | 271 | 4 | $141.90 | $472.15 |
| Bea Lindholm | @bealindholm | Winter glow | 101 | 3 | $139.20 | $62.15 |
| Lucy Penhall | @lucypenhall | Retinol launch | 232 | 2 | $118.25 | $401.90 |
| Carmen Vidal | @carmen.vidal | Winter glow | 78 | 2 | $102.55 | $45.90 |
| Noor Saleh | @noorsaleh | Retinol launch | 196 | 2 | $94.80 | $341.25 |
| Nell Ashby | @nellashby | Winter glow | 58 | 1 | $85.45 | $28.86 |
| Kit Marsden | @kitmarsden | Retinol launch | 162 | 1 | $72.15 | $278.40 |
| Tess Galloway | @tessgalloway | Retinol launch | 131 | 1 | $55.40 | $214.65 |
| Abby Shaw | @abbyshaw | Retinol launch | 103 | 1 | $40.10 | $160.10 |

- All 38 add up to 18,420 clicks, 575 purchases, $28,346.25 final and $19,870.15 settling, the overview's totals.
- Form for this set isn't written, because none of them is on page 1. Retinol launch creators have only three weeks, so a full six-week form would be wrong for them anyway.

### Brand: placements (brand-placements.html)
- Basis: Clicks are the 30-day counts (PLACES). The funnel columns and Final sales are the final days, Nov 3 to Nov 18. These match the overview tiles in Final view: 4,373 / 1,147 / 575 / 666 / $28,346.25.
- The settling part sits as a second line, in the settling style, the way the overview tiles show it.

| Placement | Clicks | Detail page views | Add to carts | Purchases | Units sold | Final sales | Sales per click |
|---|---|---|---|---|---|---|---|
| ManyChat | 7,202 | 1,962, +1,733 settling | 527, +441 settling | 261, +228 settling | 302, +265 settling | $12,869.20, +$9,021 settling | $1.79 |
| Link-in-bio | 6,631 | 1,412, +1,215 settling | 359, +305 settling | 183, +160 settling | 212, +186 settling | $9,014.11, +$6,319 settling | $1.36 |
| Facebook bio button | 4,587 | 999, +904 settling | 261, +226 settling | 131, +114 settling | 152, +133 settling | $6,462.94, +$4,530 settling | $1.41 |
| All placements | 18,420 | 4,373, +3,852 settling | 1,147, +972 settling | 575, +502 settling | 666, +584 settling | $28,346.25, +$19,870 settling | $1.54 |

- Rows are in order of final sales, as on the overview's placements tile.
- Sales per click is final sales ÷ 30-day clicks, which is how the overview's foot line gets "$1.79" and "$1.36".
- Purchases split the final sales at the AOV of 49.3.

### Brand: tracking links (brand-links.html)
Columns: Creator / Campaign / Placement / Link / Clicks / Purchases / Final sales ("1 to 20 of 114")

| Creator | Campaign | Placement | Link | Clicks | Purchases | Final sales |
|---|---|---|---|---|---|---|
| Imani Brooks | Winter glow | ManyChat | amazon.com/dp/B0D7K2QW4L?maas=maas_adg_api_588124019_static_9_129 | 1,104 | 48 | $2,364.16 |
| Imani Brooks | Winter glow | Link-in-bio | amazon.com/dp/B0D7K2QW4L?maas=maas_adg_api_588124019_static_9_131 | 812 | 39 | $1,901.00 |
| Marcus Webb | Winter glow | Link-in-bio | amazon.com/dp/B0D7K2QW4L?maas=maas_adg_api_588124019_static_6_118 | 693 | 25 | $1,241.41 |
| Imani Brooks | Winter glow | Facebook bio button | amazon.com/dp/B0D7K2QW4L?maas=maas_adg_api_588124019_static_9_133 | 494 | 25 | $1,230.00 |
| Sadie Quinn | Winter glow | ManyChat | amazon.com/dp/B0D7K2QW4L?maas=maas_adg_api_588124019_static_4_104 | 745 | 23 | $1,127.41 |
| Marcus Webb | Winter glow | ManyChat | amazon.com/dp/B0D7K2QW4L?maas=maas_adg_api_588124019_static_6_116 | 807 | 22 | $1,089.00 |
| Sadie Quinn | Winter glow | Facebook bio button | amazon.com/dp/B0D7K2QW4L?maas=maas_adg_api_588124019_static_4_108 | 567 | 21 | $1,058.99 |
| Priya Raman | Winter glow | Link-in-bio | amazon.com/dp/B0D7K2QW4L?maas=maas_adg_api_588124019_static_7_124 | 501 | 17 | $834.89 |
| Ana Ferreira | Winter glow | ManyChat | amazon.com/dp/B0D7K2QW4L?maas=maas_adg_api_588124019_static_5_110 | 544 | 15 | $726.49 |
| Sadie Quinn | Winter glow | Link-in-bio | amazon.com/dp/B0D7K2QW4L?maas=maas_adg_api_588124019_static_4_106 | 421 | 14 | $706.65 |
| Theo Lindqvist | Holiday sets | ManyChat | amazon.com/dp/B0DH7RX2NM?maas=maas_adg_api_588124207_static_2_212 | 473 | 14 | $693.65 |
| Priya Raman | Winter glow | ManyChat | amazon.com/dp/B0D7K2QW4L?maas=maas_adg_api_588124019_static_7_122 | 494 | 14 | $692.05 |
| Ana Ferreira | Winter glow | Link-in-bio | amazon.com/dp/B0D7K2QW4L?maas=maas_adg_api_588124019_static_5_112 | 430 | 14 | $670.63 |
| Jade Okafor | Holiday sets | ManyChat | amazon.com/dp/B0DH7RX2NM?maas=maas_adg_api_588124207_static_3_218 | 603 | 13 | $654.92 |
| Ana Ferreira | Winter glow | Facebook bio button | amazon.com/dp/B0D7K2QW4L?maas=maas_adg_api_588124019_static_5_114 | 446 | 13 | $649.04 |
| Theo Lindqvist | Holiday sets | Link-in-bio | amazon.com/dp/B0DH7RX2NM?maas=maas_adg_api_588124207_static_2_214 | 313 | 13 | $645.80 |
| Theo Lindqvist | Holiday sets | Facebook bio button | amazon.com/dp/B0DH7RX2NM?maas=maas_adg_api_588124207_static_2_216 | 312 | 12 | $574.76 |
| Lena Morales | Holiday sets | ManyChat | amazon.com/dp/B0DH7RX2NM?maas=maas_adg_api_588124207_static_5_230 | 434 | 12 | $569.14 |
| Lena Morales | Holiday sets | Link-in-bio | amazon.com/dp/B0DH7RX2NM?maas=maas_adg_api_588124207_static_5_232 | 341 | 10 | $504.12 |
| Jade Okafor | Holiday sets | Link-in-bio | amazon.com/dp/B0DH7RX2NM?maas=maas_adg_api_588124207_static_3_220 | 276 | 9 | $459.39 |

- Every figure is a leaderboard creator's global.js value for that placement.
- No other Haverly Skin link passes $459.39. Grace Mwangi's best is ManyChat, $438.60, and Iris Fenn's is ManyChat, $402.30. Anyone who extends this data should keep it that way.
- Remaining link strings for these creators: Priya Facebook bio button `..._static_7_126`, Marcus Facebook bio button `..._static_6_120`, Jade Facebook bio button `..._static_3_222`, Lena Facebook bio button `..._static_5_234`.

### Brand: reports (brand-reports.html)
- "Weekly report": on. "Monthly report": on.
- "Who gets them":

| Name | Email |
|---|---|
| Nathan Ellery | nathan@haverlyskin.example |
| Joanna Pike | joanna@haverlyskin.example |
| Ravi Anand | ravi@haverlyskin.example |

### Brand: settings (brand-settings.html)
- Team tab: the same three rows as the admin brand detail's Team tab (Nathan Ellery 6 min ago, Joanna Pike Yesterday, Ravi Anand Nov 27).
- API keys tab: the two Haverly Skin rows (Reporting key, Spreadsheet sync), as on the admin brand detail.

### Brand: onboarding (onboarding-brand.html)
- Step 1:
  - "Your name": Nathan Ellery
  - "Email" (read only): nathan@haverlyskin.example
  - "Password": empty
- He is the brand user in the top bar avatar (people/person-black-jacket.jpg). The team invite email goes to the same address.

### Creator: links (creator-links.html)
Two groups, rows in the built order (ManyChat, Link-in-bio, Facebook bio button):
- **Winter glow** / "Haverly Skin, ends Dec 31"
  - ManyChat, "1,104 clicks, 12%", amazon.com/dp/B0D7K2QW4L?maas=maas_adg_api_588124019_static_9_129
  - Link-in-bio, "812 clicks, 10%", amazon.com/dp/B0D7K2QW4L?maas=maas_adg_api_588124019_static_9_131
  - Facebook bio button, "494 clicks, 8%", amazon.com/dp/B0D7K2QW4L?maas=maas_adg_api_588124019_static_9_133
- **Summer shine** / "Juniper Row Hair, ended Sep 27"
  - ManyChat, "0 clicks, 12%", amazon.com/dp/B0CZ6LM4PE?maas=maas_adg_api_586230571_static_7_175
  - Link-in-bio, "0 clicks, 10%", amazon.com/dp/B0CZ6LM4PE?maas=maas_adg_api_586230571_static_7_177
  - Facebook bio button, "0 clicks, 8%", amazon.com/dp/B0CZ6LM4PE?maas=maas_adg_api_586230571_static_7_179
- Clicks are the last 30 days, matching Home's "By placement" card.
- Whether an ended campaign's links keep counting is question 19. The rows keep "Copy" as every row does.

### Creator: statements (creator-statements.html)

| Row | Small line | Total | Pill |
|---|---|---|---|
| November statement | Ready to lock after Dec 14 | $1,206.80 | Settling |
| October statement | Includes a −$22.40 refund adjustment | $1,186.40 | Locked |
| September statement | Juniper Row Hair, Summer shine | $425.90 | Locked |
| August statement | Juniper Row Hair, Summer shine | $286.40 | Locked |

**September lines** (sheet header "September 2026", "Juniper Row Hair")

| Line | Amount |
|---|---|
| Commission, ManyChat, 12% of $1,842.50 | $221.10 |
| Commission, Link-in-bio, 10% of $1,406.00 | $140.60 |
| Commission, Facebook bio button, 8% of $802.50 | $64.20 |
| Total | $425.90 |

**August lines** (sheet header "August 2026", "Juniper Row Hair")

| Line | Amount |
|---|---|
| Commission, ManyChat, 12% of $1,215.00 | $145.80 |
| Commission, Link-in-bio, 10% of $968.00 | $96.80 |
| Commission, Facebook bio button, 8% of $547.50 | $43.80 |
| Total | $286.40 |

- Admin status lines:
  - September: "Approved Oct 16" / "Locked Oct 20"
  - August: "Approved Sep 15" / "Locked Sep 17"
- These are stand-in dates, not a lock rule.

### Creator: profile (creator-profile.html)
- About you: Name "Imani Brooks", Email "imani.brooks@mail.example"
- Social accounts:

| Platform | Handle | Followers |
|---|---|---|
| Instagram | @imanimakes | 48.2K |
| TikTok | @imanimakes | 21.7K |
| Facebook | @imanimakes | 12.6K |

- Placements you use: ManyChat, Link-in-bio and Facebook bio button, all on
- Payout email: "imanibrooks.pay@mail.example"

---

### Emails: report previews

**Weekly report, "By placement"**. The rows add up to the existing totals, $6,412.80 final and $4,105.60 settling. See conflict 6 before building this.

| Placement | Clicks | Final sales | Settling |
|---|---|---|---|
| ManyChat | 1,838 | $2,911.35 | +$1,864 settling |
| Link-in-bio | 1,694 | $2,040.15 | +$1,307 settling |
| Facebook bio button | 1,173 | $1,461.30 | +$935 settling |

- Exact settling amounts: $1,863.90, $1,306.60 and $935.10.
- Clicks are global.js's Nov 24 to Nov 30 days (4,705), split close to the 30-day shares.

**Monthly report** (change 4: November final $31,506.60, settling $18,227.08)

| Placement | Clicks | Final sales | Settling |
|---|---|---|---|
| ManyChat | 7,060 | $14,304.00 | +$8,275 settling |
| Link-in-bio | 6,500 | $10,019.26 | +$5,796 settling |
| Facebook bio button | 4,497 | $7,183.34 | +$4,156 settling |

- Final sales are PLACES' final figures plus Nov 1 and Nov 2 ($1,434.80, $1,005.15, $720.40).
- Settling is PLACES' settling figures less Dec 1 and Dec 2 ($745.75, $522.45, $374.87).
- Clicks: Nov 3 to Nov 30 from global.js (17,055), plus 1,002 on Nov 1 and Nov 2.

**Monthly report, "Top creators"**

| Creator | Final sales, November |
|---|---|
| Imani Brooks | $6,107.56 |
| Sadie Quinn | $3,215.80 |
| Marcus Webb | $2,847.13 |

- Each is the 30-day final figure plus that creator's share of Nov 1 and Nov 2: $612.40, $322.75 and $285.70.

---

### Add to the swap list
- The admin: Talia Brennan, talia@aic.example, and two more admins (Owen Marchetti, Lydia Sato).
- Brand teams: the 15 brand users, their emails and last-active times. This includes Haverly Skin's Nathan Ellery, Joanna Pike and Ravi Anand.
- Eleven campaign names, with their dates, creator counts and statuses:
  - Morning routine, Cozy corners, Holiday baking, Cast iron basics, Calm paws
  - Curl care, Summer shine, First foods, Fresh start, Winter blends
  - Spring reset now also has dates
- Every creator name, handle and email added here, about 75 people: the Haverly Skin roster, other brands' top creators, invited creators and statement-only names. Also the six applicants and four decided applications, with their social accounts, follower counts and answers.
- Imani's history: TikTok 21.7K and Facebook 12.6K, her Summer shine campaign, her August and September statements, and her email and payout email.
- Per-brand figures: clicks, final sales, settling, creator counts and sync times.
- The campaign ASINs, link numbers and every link string.
- Brand API key names, dates and full key values.
- The Discord webhook URL and the subscriptions endpoint URL.
- The commission rates and retainers for Sadie Quinn, Marcus Webb, Theo Lindqvist, Rafe Donnelly and Sam Whitlock.
- October and November statement rows, the reconciliation rows and the October paid-out amount.
- The admin's November earnings figure ($45,708.64) and its window bar.
- Analytics: the weekly, monthly and cohort figures.
- Report email settings and recipient counts for each brand.
- The email "By placement" and "Top creators" rows.

### Questions for the client (added)
17. **Statements.** Is there one statement per creator per brand each month, or one per creator covering every brand? The app shows one per brand, because the statement sheet names a brand.
18. **Retainers.** Does a monthly retainer belong to one brand, or to the creator across all brands? Which brand's statement carries it?
19. **Ended campaigns.** When a campaign ends, should its tracking links keep counting clicks and sales, and should creators still be able to copy them?
20. **Weekly report.** Should the weekly email report the sales that became final that week, or everything reported so far, settling included?
21. **Applications.** Does every creator who applies go to the AIC team, or can a brand see and approve applicants for its own campaigns?

### What I left out, and why
- **Per-brand Trends series.** Only the all-brands weekly and monthly series are written. Choosing a single brand in Analytics has no series yet. Global.js covers only Haverly Skin's last 30 days, so earlier weeks for any brand would be pure invention. Ask me if the brand select must work before review.
- **Statement rows for September and August.** Only October and November have rows. The month select lists all four months. September and August have counts (38 and 19, all locked) and Imani's sheets, but no table rows.
- **Form for the Haverly Skin creators past row 20.** It isn't on any page that's written.
- **Urgency colours on Applications, and an admin portrait.** Urgency colours are design calls, and an admin portrait would need a new licensed photo.
- **Anything that needs a rule.** I set no lock dates as rules, no payout dates, no rate rules and no review times. The approve and lock dates are single stand-in dates only.

### What changed in this file
- Added stand-in data for every remaining admin, brand and creator screen, and for the two report emails, as listed above. Also added five swap list groups and questions 17 to 21.
- Replaced:
  - Imani's leaderboard figures (change 1)
  - the applicant's name, Celia Bramwell (change 2)
  - Copperleaf Kitchen's tile line (change 3)
  - the monthly email totals (change 4)
  - the creators pager "1 to 20 of 214" (change 6)
  - the brand account panel head (change 7)
- Recommended: the Home counter strip's sales total (change 5).
- Flagged for the Chief Officer:
  - the admin window bar's Dec 1 and Dec 2 days (conflict 5)
  - the weekly email's "final" framing (conflict 6)

---

## Update 2026-12-03 (3): checkpoint 3, section (a)

Copywriter, 2026-12-03. Sources: build/checkpoint-3-notes.md section (a) and its rulings, build/handover.md, this file, site/data/creators.json, the SALES, CLICKS and PLACES arrays and the overview logic in site/assets/global.js, and the meta descriptions in the six built pages handover.md names. The Lens and lens-staging links and the client's Loom videos were not opened. Nothing was searched for.

Everything above stands unless a line here replaces it. This section adds UI lines and stand-in data only. It sets no business rules: no lock timing, report timing, rates or targets. Section (b) items, including the other copy gaps in handover.md (b9), are not in this update.

### (a1) Brand overview: ranges with nothing final yet

**When it applies.** Any range whose final sales are $0.00. With today at Dec 2, that is "Last 7 days" (Nov 26 to Dec 2) and "Last 14 days" (Nov 19 to Dec 2). "Last 30 days" is unchanged.
- Note for the Chief Officer: ruling (a1) says ranges "shorter than the 14-day window", which strictly means only Last 7 days. Last 14 days also has nothing final, so the lines below cover both, and I recommend Last 14 days opens on Settling too. If the ruling stands as written, use these lines for Last 7 days only and keep Last 14 days on Final.

**The one line** (the range's own start date, always ending at Dec 2):
"Nothing from Nov 26 to Dec 2 is final yet."

**Figure, per view**

| View | Figure, Last 7 days | Figure, Last 14 days | Line under the figure |
|---|---|---|---|
| Settling (the page opens here) | $8,517.26 | $19,870.15 | "Nothing from Nov 26 to Dec 2 is final yet. Every click in this range is still inside its 14 day window." |
| Final | $0.00 | $0.00 | "Nothing from Nov 26 to Dec 2 is final yet. $8,517.26 is still settling from clicks in the last 7 days." |
| Projected | "about" plus the built estimate | as built | "An estimate. Nothing from Nov 26 to Dec 2 is final yet." |

- For Last 14 days, swap in "Nov 19" and "in the last 14 days".
- Derived: $8,517.26 is SALES Nov 26 to Dec 2 (the last 7 entries). $19,870.15 is Nov 19 to Dec 2.

**The "still settling" line follows the range** (every range, every view that shows it):
- Last 30 days: "$19,870.15 more is still settling from clicks in the last 14 days." (as now)
- Last 14 days: "$19,870.15 is still settling from clicks in the last 14 days." No "more", because there is no final figure for it to be more than.
- Last 7 days: "$8,517.26 is still settling from clicks in the last 7 days."
- Rule for the build: "in the last N days", where N is the range or 14, whichever is smaller. Drop "more" whenever the final figure is $0.00.

**Window bar**
- Start label follows the range: "Nov 26" for Last 7 days, "Nov 19" for Last 14 and 30 days. The end stays "Today".
- Group label: "The last 7 days of clicks, oldest first" (or 14).
- Day names and readouts are unchanged ("Nov 28, day 5 of 14, $1,507.00 reported so far").

**KPI tiles, when final is $0.00**
- Settling view meta line: "All still settling" (instead of repeating the tile's own figure).
- Final view: "+$8,517 settling" style, as now. Clicks keep "Counted at the click".

**Placements tile, when final is $0.00**
- Shares rank on settling sales, as the build already does.
- Foot line: "ManyChat has brought in $X in sales per click so far, against $Y for link-in-bio." The placement names and amounts are whatever the build ranks. "So far" replaces "earns" because nothing behind the figure is final.

**Chart aria, when final is $0.00**
- "Sales by day, last 7 days. Every day in this range is still settling. Use the arrow keys to read each day."
- The hint at rest is already range-following ("Nov 26 to Dec 2. Point at a day to read it.").

### (a2) Brand campaigns: Holiday sets and Retinol launch

**Product on each row.** Each campaign has one Amazon product (the create-campaign dialog's "Amazon product" field). Photos are the two Haverly Skin photos already in the set.

| Campaign | Product line | Photo |
|---|---|---|
| Winter glow | Vitamin C serum | products/product-amber-dropper |
| Holiday sets | Vitamin C serum holiday set | products/product-amber-dropper |
| Retinol launch | Retinol night cream | products/product-frosted-jar |

- Row thumbnails sit beside the campaign name, so alt="".
- On the detail view, where the photo stands alone: Winter glow and Holiday sets use "Amber glass dropper bottle of Vitamin C serum". Retinol launch uses "Frosted glass jar of Retinol night cream beside its box".
- Note: Winter glow and Holiday sets share a photo because the set has only two Haverly Skin product photos. "Vitamin C serum holiday set" is a new stand-in (swap list). The client hasn't said what any campaign sells (question 22).

**Rows at 390, stacked cards.** Each card: photo, campaign name, product line, Status pill, then "18 creators", "Oct 6 to Dec 31", and two figures labelled "Final sales" and "Settling". The whole card opens the detail view. Screen readers: "Winter glow, Live, 18 creators, Oct 6 to Dec 31, final sales $18,920.40, $10,632.85 settling".

#### Holiday sets detail
- Title: "Holiday sets"
- Meta line: "12 creators, ends Dec 24"
- Product line: "Vitamin C serum holiday set"
- Figure, per view:

| View | Figure | Line under it |
|---|---|---|
| Final | $8,512.30 | "$6,084.90 more is still settling from clicks in the last 14 days." |
| Settling | $14,597.20 | "$6,084.90 of it is still settling from clicks in the last 14 days." |
| Projected | about $15,830 | "An estimate. Final so far: $8,512.30." |

- Projected is final plus settling × 1.202811, the same method as Winter glow.

**Creators tab** (all 12, no pager; portraits for Theo, Jade and Lena from creators.json, initials for the rest; placements: the three tiles on every row)

| Creator | Handle | Clicks | Purchases | Final sales | Settling | Form |
|---|---|---|---|---|---|---|
| Theo Lindqvist | @theo.lindq | 1,098 | 39 | $1,914.21 | $1,261.57 | [-1, -1, 1, 1, 0, 1] |
| Jade Okafor | @jadeokafor | 1,017 | 27 | $1,352.47 | $988.57 | [-1, 1, -1, 1, 0, 0] |
| Lena Morales | @lenamorales | 900 | 25 | $1,244.11 | $891.04 | [1, 0, 1, 1, 0, -1] |
| Grace Mwangi | @gracemwangi | 452 | 18 | $884.20 | $598.40 | [0, 1, 1, 1, 0, 1] |
| Iris Fenn | @irisfenn | 371 | 15 | $702.65 | $481.25 | [1, 1, 0, 1, -1, 1] |
| Femi Lawal | @femilawal | 318 | 12 | $566.30 | $402.70 | [1, 0, 1, -1, 1, 0] |
| Sienna Doyle | @siennadoyle | 274 | 11 | $471.85 | $341.15 | [0, 1, -1, 1, 1, -1] |
| Rosa Nguyen | @rosanguyen | 236 | 9 | $402.10 | $296.80 | [0, 0, 1, 1, -1, 1] |
| Hattie Lowe | @hattielowe | 201 | 8 | $328.45 | $248.35 | [0, 1, 0, 1, 1, -1] |
| Mara Quill | @maraquill | 172 | 5 | $266.90 | $212.60 | [0, 1, 0, -1, 1, 0] |
| Ines Duarte | @ines.duarte | 158 | 4 | $210.75 | $189.05 | [1, 0, -1, 0, 1, 1] |
| Poppy Hart | @poppyhart | 136 | 3 | $168.31 | $173.42 | [-1, 0, 1, 1, 0, -1] |

- Totals: 5,333 clicks, 176 purchases, $8,512.30 final, $6,084.90 settling. They match the campaigns table.
- Every figure is from the brand creators roster above. Theo, Jade and Lena are their global.js leaderboard values. The form for Mara Quill, Ines Duarte and Poppy Hart is new (they were past row 20, so none was written).

**Placements tab**

| Placement | Clicks | Purchases | Final sales | Settling | Sales per click |
|---|---|---|---|---|---|
| ManyChat | 2,241 | 91 | $4,328.49 | $2,952.77 | $1.93 |
| Link-in-bio | 1,698 | 46 | $2,258.28 | $1,489.84 | $1.33 |
| Facebook bio button | 1,394 | 39 | $1,925.53 | $1,642.29 | $1.38 |

**Tracking links tab** ("1 to 20 of 36", final sales, highest first). Display strings are `amazon.com/dp/B0DH7RX2NM?maas=maas_adg_api_588124207_static_<a>_<b>`; only the suffix is listed.

| Creator | Placement | Suffix | Clicks | Purchases | Final sales |
|---|---|---|---|---|---|
| Theo Lindqvist | ManyChat | _2_212 | 473 | 14 | $693.65 |
| Jade Okafor | ManyChat | _3_218 | 603 | 13 | $654.92 |
| Theo Lindqvist | Link-in-bio | _2_214 | 313 | 13 | $645.80 |
| Theo Lindqvist | Facebook bio button | _2_216 | 312 | 12 | $574.76 |
| Lena Morales | ManyChat | _5_230 | 434 | 12 | $569.14 |
| Lena Morales | Link-in-bio | _5_232 | 341 | 10 | $504.12 |
| Jade Okafor | Link-in-bio | _3_220 | 276 | 9 | $459.39 |
| Grace Mwangi | ManyChat | _1_206 | 142 | 10 | $438.60 |
| Iris Fenn | ManyChat | _4_224 | 124 | 9 | $402.30 |
| Femi Lawal | ManyChat | _6_236 | 110 | 8 | $362.50 |
| Sienna Doyle | ManyChat | _7_242 | 88 | 6 | $308.10 |
| Rosa Nguyen | ManyChat | _8_248 | 72 | 5 | $242.85 |
| Grace Mwangi | Facebook bio button | _1_210 | 164 | 4 | $239.80 |
| Jade Okafor | Facebook bio button | _3_222 | 138 | 5 | $238.16 |
| Hattie Lowe | ManyChat | _9_254 | 68 | 5 | $214.70 |
| Grace Mwangi | Link-in-bio | _1_208 | 146 | 4 | $205.80 |
| Mara Quill | ManyChat | _10_260 | 57 | 4 | $176.40 |
| Lena Morales | Facebook bio button | _5_234 | 125 | 3 | $170.85 |
| Iris Fenn | Facebook bio button | _4_228 | 131 | 3 | $160.20 |
| Ines Duarte | ManyChat | _11_266 | 42 | 3 | $155.33 |

The other 16 links, for search, sorting and page 2:

| Creator | Placement | Suffix | Clicks | Purchases | Final sales |
|---|---|---|---|---|---|
| Iris Fenn | Link-in-bio | _4_226 | 116 | 3 | $140.15 |
| Femi Lawal | Facebook bio button | _6_240 | 108 | 2 | $139.75 |
| Poppy Hart | ManyChat | _12_272 | 28 | 2 | $110.00 |
| Rosa Nguyen | Facebook bio button | _8_252 | 86 | 3 | $104.15 |
| Mara Quill | Facebook bio button | _10_264 | 58 | 1 | $90.50 |
| Sienna Doyle | Link-in-bio | _7_244 | 88 | 2 | $88.20 |
| Sienna Doyle | Facebook bio button | _7_246 | 98 | 3 | $75.55 |
| Hattie Lowe | Facebook bio button | _9_258 | 67 | 2 | $73.50 |
| Femi Lawal | Link-in-bio | _6_238 | 100 | 2 | $64.05 |
| Poppy Hart | Facebook bio button | _12_276 | 47 | 1 | $58.31 |
| Ines Duarte | Link-in-bio | _11_268 | 56 | 1 | $55.42 |
| Rosa Nguyen | Link-in-bio | _8_250 | 78 | 1 | $55.10 |
| Hattie Lowe | Link-in-bio | _9_256 | 66 | 1 | $40.25 |
| Poppy Hart | Link-in-bio | _12_274 | 61 | 0 | $0.00 |
| Ines Duarte | Facebook bio button | _11_270 | 60 | 0 | $0.00 |
| Mara Quill | Link-in-bio | _10_262 | 57 | 0 | $0.00 |

- Each creator's three links add up to their row in the Creators tab. The 36 links add up to the Placements tab.
- Theo, Jade and Lena's links are their global.js values (and already on Brand tracking links). Grace Mwangi's best is still ManyChat $438.60 and Iris Fenn's ManyChat $402.30, as this file set earlier, so no new link passes $459.39.
- Suffixes follow the built pattern (`_<a>_<b>`, b = 206 + 6 × (a − 1), then +2 and +4). Theo, Jade and Lena's existing suffixes fit it.

#### Retinol launch detail
- Title: "Retinol launch"
- Meta line: "8 creators, ends Jan 15"
- Product line: "Retinol night cream"
- Second line under the meta line: "Started Nov 17, so only Nov 17 and Nov 18 are final so far."
- Figure, per view:

| View | Figure | Line under it |
|---|---|---|
| Final | $913.55 | "$3,152.40 more is still settling from clicks in the last 14 days." |
| Settling | $4,065.95 | "$3,152.40 of it is still settling from clicks in the last 14 days." |
| Projected | about $4,710 | "An estimate. Final so far: $913.55." |

**Creators tab** (all 8, initials, the three placement tiles on every row)

| Creator | Handle | Clicks | Purchases | Final sales | Settling | Form |
|---|---|---|---|---|---|---|
| Yara Haddad | @yarahaddad | 398 | 4 | $214.60 | $702.35 | Started Nov 17 |
| Clara Voss | @claravoss | 332 | 4 | $176.35 | $581.60 | Started Nov 17 |
| Amara Eze | @amaraeze | 271 | 4 | $141.90 | $472.15 | Started Nov 17 |
| Lucy Penhall | @lucypenhall | 232 | 2 | $118.25 | $401.90 | Started Nov 17 |
| Noor Saleh | @noorsaleh | 196 | 2 | $94.80 | $341.25 | Started Nov 17 |
| Kit Marsden | @kitmarsden | 162 | 1 | $72.15 | $278.40 | Started Nov 17 |
| Tess Galloway | @tessgalloway | 131 | 1 | $55.40 | $214.65 | Started Nov 17 |
| Abby Shaw | @abbyshaw | 103 | 1 | $40.10 | $160.10 | Started Nov 17 |

- Totals: 1,825 clicks, 19 purchases, $913.55 final, $3,152.40 settling.
- Form: "Started Nov 17" in the muted text style, in place of the six-week pills. The campaign is two and a half weeks old, almost all of it still settling, so a week-on-week form would compare figures that are still moving. Same words for screen readers.

**Placements tab**

| Placement | Clicks | Purchases | Final sales | Settling | Sales per click |
|---|---|---|---|---|---|
| ManyChat | 704 | 8 | $436.75 | $1,606.30 | $0.62 |
| Link-in-bio | 677 | 6 | $292.85 | $850.20 | $0.43 |
| Facebook bio button | 444 | 5 | $183.95 | $695.90 | $0.41 |

- Sales per click is low because only two days of the 30 are final. A line under the table: "Sales per click counts final sales only, and only Nov 17 and Nov 18 are final so far."

**Tracking links tab** ("1 to 20 of 24"). Display strings are `amazon.com/dp/B0DJ4TPZ8C?maas=maas_adg_api_588124366_static_<a>_<b>`.

| Creator | Placement | Suffix | Clicks | Purchases | Final sales |
|---|---|---|---|---|---|
| Yara Haddad | ManyChat | _1_301 | 206 | 2 | $118.40 |
| Clara Voss | Link-in-bio | _2_309 | 162 | 2 | $88.60 |
| Amara Eze | ManyChat | _3_313 | 158 | 2 | $84.10 |
| Kit Marsden | ManyChat | _6_331 | 70 | 1 | $72.15 |
| Lucy Penhall | ManyChat | _4_319 | 64 | 1 | $62.40 |
| Yara Haddad | Link-in-bio | _1_303 | 118 | 1 | $61.75 |
| Lucy Penhall | Link-in-bio | _4_321 | 98 | 1 | $55.85 |
| Tess Galloway | Link-in-bio | _7_339 | 63 | 1 | $55.40 |
| Clara Voss | ManyChat | _2_307 | 104 | 1 | $52.30 |
| Noor Saleh | Facebook bio button | _5_329 | 60 | 1 | $47.40 |
| Noor Saleh | ManyChat | _5_325 | 58 | 1 | $47.40 |
| Abby Shaw | Facebook bio button | _8_347 | 43 | 1 | $40.10 |
| Clara Voss | Facebook bio button | _2_311 | 66 | 1 | $35.45 |
| Yara Haddad | Facebook bio button | _1_305 | 74 | 1 | $34.45 |
| Amara Eze | Link-in-bio | _3_315 | 63 | 1 | $31.25 |
| Amara Eze | Facebook bio button | _3_317 | 50 | 1 | $26.55 |
| Noor Saleh | Link-in-bio | _5_327 | 78 | 0 | $0.00 |
| Lucy Penhall | Facebook bio button | _4_323 | 70 | 0 | $0.00 |
| Kit Marsden | Link-in-bio | _6_333 | 55 | 0 | $0.00 |
| Tess Galloway | Facebook bio button | _7_341 | 44 | 0 | $0.00 |

- Page 2: Abby Shaw Link-in-bio _8_345, 40 clicks; Kit Marsden Facebook bio button _6_335, 37; Tess Galloway ManyChat _7_337, 24; Abby Shaw ManyChat _8_343, 20. All 0 purchases, $0.00.
- Ties at $0.00 sort by clicks. Yara, Clara and Amara's rows are the ones already on Admin tracking links.

**Checks across all three campaigns**
- Placements: Winter glow + Holiday sets + Retinol launch = the overview's PLACES. ManyChat $8,103.96 + $4,328.49 + $436.75 = $12,869.20; link-in-bio $6,462.98 + $2,258.28 + $292.85 = $9,014.11; Facebook bio button $4,353.46 + $1,925.53 + $183.95 = $6,462.94.
- Settling: $4,461.98 + $2,952.77 + $1,606.30 = $9,021.05; $3,978.67 + $1,489.84 + $850.20 = $6,318.71; $2,192.20 + $1,642.29 + $695.90 = $4,530.39.
- Clicks 7,202 / 6,631 / 4,587 and purchases 261 / 183 / 131 add up the same way.
- Note for the Chief Officer: Winter glow's placements tab (written earlier) takes 4,962 of Haverly Skin's 7,202 ManyChat clicks, and Theo, Jade and Lena take 1,510 more. That leaves the other 14 Holiday sets and Retinol launch creators only 262 ManyChat clicks between them, so their ManyChat links show very few clicks against several purchases (Grace Mwangi: 40 clicks, 10 purchases). It adds up, but a careful reader may notice. Fixing it means moving ManyChat clicks out of Winter glow's placements tab. Tell me and I'll redo both. (Done in Update 2026-12-03 (4), ManyChat rebalance.)

### (a3) Side sheets for rows that had no detail page

Shared:
- Each sheet is named for its row: aria "Details for Sadie Quinn" (creators) or "Rafe Donnelly, October 2026 statement" (statements).
- Close button aria: "Close". Esc and a click outside also close it, as with the top bar panels.
- Every value is the row's own figure, from the table it opens from. Nothing else.
- Imani Brooks's rows keep opening her full pages (admin-creator.html, admin-statement.html). No sheet ever shows her lines, links or history under another name.

**Admin creators** (admin-creators.html)
- Head: initials, name, @handle, status pill
- Rows: "Email" / "Brands" / "Campaigns" / "Placements" / "Clicks, 30 days" / "Final sales, 30 days" / "Earned, November"
- Line under the figures: "Clicks are from the last 30 days. Final sales are from clicks Nov 3 to Nov 18."
- Links:
  - "Commission rules", for the six creators with rules (Imani Brooks, Marcus Webb, Rafe Donnelly, Sadie Quinn, Sam Whitlock, Theo Lindqvist). Opens admin-commissions.html with that creator picked.
  - "Statements and payouts", for every Active creator. Opens admin-statements.html, November 2026.
  - "Full profile", Imani Brooks only.
- Invited rows:
  - "Placements": "None yet"
  - Line: "Invited to Holiday baking. Their links appear once they accept and choose placements." (their campaign from the row)
- Applied rows:
  - "Brands" and "Campaigns": "None yet". "Placements" becomes "Applied with".
  - Link: "Review application", opens admin-applications.html.

**Admin statements** (admin-statements.html)
- Head: name, brand, month ("October 2026"), status pill
- Rows: "Commission" / "Retainer" / "Adjustments" / "Total"
- Adjustment line, only when the row has one: "Includes a −$15.80 adjustment". The type isn't in the row, so it doesn't say refund.
- Status line:
  - Settling: "Ready to lock after Dec 14"
  - Approved: "Approved, ready to lock"
  - Locked: "Locked"
  - Imani's rows keep their dates ("Approved Nov 16", "Locked Nov 18") and open her statement.
- Links: "Commission rules" for the six above. Imani only: "Open statement".
- Note: the sheet has no Approve or Lock buttons. The page's bulk actions already do that, and a sheet button would need its own confirm copy.

**Brand creators** (brand-creators.html, and the Creators tab of each campaign detail)
- Head: portrait for the eight in creators.json, initials otherwise; name, @handle
- Rows: "Campaign" / "Placements" (the three tiles) / "Clicks, 30 days" / "Purchases" / "Final sales" / "Settling" / "Form, last 6 weeks" (or "Started Nov 17" for Retinol launch creators)
- Line under the figures: "Final sales are from clicks Nov 3 to Nov 18. Settling is from clicks since Nov 19."
- Links: "Tracking links", opens brand-links.html filtered to that creator; the campaign name ("Holiday sets"), opens that campaign's detail.
- Brands never see earnings, rates or statements, so none of those appear.

### (a4) Weekly report email (admin and brand "Send a test" preview)

Replaces the Weekly report block in Emails and notifications, and conflict 6. It reports the latest full week whose clicks are all final, Nov 10 to Nov 16. Question 20 stays open.

- Subject: "Haverly Skin, Nov 10 to Nov 16: $12,848.91 in final sales from creators"
- Preheader: "Plus $19,870.15 still settling from clicks since Nov 19."
- Heading: "Nov 10 to Nov 16 is final"
- Figure label: "Final sales from creators, Nov 10 to Nov 16"
- Figure: $12,848.91
- Line under the label: "The latest full week in which every click's 14 day window has closed."
- **What is still settling since then** (the one line, under the figure): "Since Nov 16: $3,655.51 more is final, from Nov 17 and Nov 18, and $19,870.15 is still settling from clicks Nov 19 to Dec 2."
- Then the window bar (as a table), Nov 19 to Today, unchanged.
- "By placement", final sales for the week:

| Placement | Clicks | Final sales |
|---|---|---|
| ManyChat | 1,593 | $5,833.41 |
| Link-in-bio | 1,467 | $4,085.95 |
| Facebook bio button | 1,015 | $2,929.55 |

- "Top creator this week": "Imani Brooks, $2,490.87"
- Button, foot, 14-day sentence and "Change email reports" link: unchanged.

How the figures were worked out from global.js:
- $12,848.91 is SALES Nov 10 to Nov 16 (entries 8 to 14). $3,655.51 is Nov 17 and Nov 18. $19,870.15 is Nov 19 to Dec 2.
- Clicks: CLICKS Nov 10 to Nov 16 add up to 4,075, split by each placement's share of the 30-day clicks.
- Placement and creator sales: their final figures scaled by the week's share of final sales ($12,848.91 ÷ $28,346.25), the way the overview's share() scales placements and creators for shorter ranges. Neither has a daily split in the data. The three placements add up to $12,848.91.
- Weeks run Tuesday to Monday, as in Analytics. Nov 10 is a Tuesday.

**Follow-on change, brand notifications panel, item 2**
- "Your weekly report is in" / "$12,848.91 in final sales from creators, Nov 10 to Nov 16. Top creator: Imani Brooks, $2,490.87."

### (a5) Counter strip and the placements error

**Home counter strip, 1440 and 390**
- "Creators onboarded 214" / "Clicks, last 30 days 182,406" / "Sales attributed $773,571" / "Statements locked 196"
- The label is "Clicks, last 30 days". The figure is unchanged. The strip stays on the swap list (question 6).

**Placements error**
- "Choose at least one."
- Used on the "Where you share links" group (apply.html), "Where will you share your links?" (creator onboarding step 3) and "Placements you use" (creator profile, when all three are switched off).
- Replaces "Choose one." for these groups only. The request access form's "You are" and "Brand Registry" keep "Choose one."

### Meta descriptions the developer wrote

| Page | As built | Verdict | Use |
|---|---|---|---|
| admin-brand.html | "Haverly Skin on AIC: overview, campaigns, creators, team, Amazon connection and API keys." | Confirmed | as built |
| admin-creator.html | "Imani Brooks on AIC: social accounts, links, commission rules and statements." | Confirmed | as built |
| admin-statement.html | "Imani Brooks's monthly statement: commission by placement, retainer and adjustments." | Replaced | "Imani Brooks's October 2026 statement for Haverly Skin: commission by placement, retainer and adjustments." The page is one named month and brand, so the description says which. |
| onboarding-brand.html | "Join Haverly Skin on AIC, connect Amazon Ads and choose your profile and marketplace." | Replaced | "Set a password, connect Haverly Skin's Amazon Ads account, and choose its advertiser profile and marketplace." The old line ran three steps together with commas, and "join" isn't the step's action. |
| onboarding-creator.html | "Create your account, add your profile, choose your placements and get a tracking link for each one." | Confirmed | as built |
| reset-password.html | "Set a new password for your AIC account." | Confirmed | as built |

All six are noindex pages, so these mostly show in shared links and browser history. None has an em dash or a claim the material doesn't support.

### Add to the swap list
- Product lines per campaign: "Vitamin C serum" (Winter glow), "Vitamin C serum holiday set" (Holiday sets), "Retinol night cream" (Retinol launch).
- Per-link figures and suffixes for Holiday sets (36) and Retinol launch (24), and the two campaigns' placement tabs.
- Form arrays for Mara Quill, Ines Duarte and Poppy Hart.
- Weekly email: $12,848.91, the By placement rows, and Imani Brooks $2,490.87 as top creator. These replace $6,412.80, $4,105.60 and Sadie Quinn $1,027.40.

### Questions for the client (added)
22. **Campaign products.** Which Amazon product (or products) does each campaign sell? The app shows one product per campaign, and Holiday sets has a stand-in product.

### What I left out, and why
- **A weekly email for the current week.** The ruling reports the latest final week. Whether the client wants sales that became final that week, or all sales reported so far, is still question 20.
- **Placement splits inside side sheets.** The ruling limits each sheet to its row's own figures, so no sheet shows per-placement lines, even for the eight creators whose splits exist in global.js.
- **Approve and Lock inside statement sheets,** for the reason given there.
- **Lock dates for statements other than Imani's.** None exist, so the sheets say "Locked" without a date.
- **A window bar for each campaign.** The data has no daily split per campaign, so nothing here gives campaign-level days.
- **The other copy gaps in handover.md** (empty-field errors for sign in, forgot password and the brand onboarding password; the "Send a test event" confirmation). They belong to (b9), after day 8.

### What changed in this file
- Added: the nothing-final line and range-following settling, window bar, tile, placements foot and chart aria lines (a1); product lines, 390 card text, and full detail views for Holiday sets and Retinol launch with creators, placements and tracking links tabs (a2); side sheet labels for admin creators, admin statements and brand creators (a3); the "Choose at least one." error (a5); question 22; four swap list items.
- Replaced: the weekly report email (subject, preheader, heading, figure, settling line, By placement, top creator) and the brand weekly report notification (a4); the counter strip label "Clicks this month" with "Clicks, last 30 days" (a5); the admin-statement and onboarding-brand meta descriptions.
- Confirmed: four of the developer's six meta descriptions.
- Flagged for the Chief Officer: Last 14 days opening on Settling (a1); the ManyChat click squeeze from Winter glow's placements tab (a2).

---

## Update 2026-12-03 (4): the AIC name, logo alt text and the ManyChat rebalance

Copywriter, 2026-12-03. Sources: brief.md ("Varun's answers, 2026-12-03"), assets/logo.jpeg and the files in site/assets/brand/ (looked at, not edited), design/rebrand-handover.md, design/rebrand-checkpoint-notes.md, design/tokens.css, build/checkpoint-3-notes.md (follow-ups), and this file. The Lens and lens-staging links and the client's Loom videos were not opened. Nothing was searched for.

Unlike the earlier updates, the lines and tables this section changes were edited **in place** above, so the table pipeline reads the right figures. The list at the end gives every old and new value. This section sets no business rules.

### 1. Where "AI Creator Accelerator" goes

The logo shows that AIC stands for "AI Creator Accelerator". The product name stays "AIC Creator Platform" (agreed offer). The company's legal name is still unknown.

**Spelled out, and only here:**

| Place | Copy | Why here |
|---|---|---|
| The full lockup's alt text: the Home request access band (the one lockup moment, rebrand note 2) and the header row of every email | "AI Creator Accelerator" | These are the words in the image. Alt text says what the logo says. |
| Footer line, every public page | "AIC Creator Platform, from AI Creator Accelerator. Creator attribution for Amazon brands, tracked from the link to the monthly statement." | The footer is where a site says whose it is. The footer shows only the small mark tile (rebrand note 2), so this line is the only place it gets the full name. |
| Home meta description | "AIC Creator Platform, from AI Creator Accelerator. A tracking link for every creator, campaign and placement, with Amazon sales synced through to each monthly statement." | It is what search results and shared links show, so it is the first place people meet the brand. |
| The last line of every email (weekly report, monthly report, campaign invite, team invite, password reset) | "AIC Creator Platform, from AI Creator Accelerator" | Same line as the footer. Brand users and creators get these before they ever see the site. |

- "from AI Creator Accelerator" is the only phrasing. Never add Inc., Ltd, LLC, "operated by", "a company" or anything that reads as a legal entity.

**Stays "AIC" or "AIC Creator Platform":**
- **Page titles and og:site_name:** "AIC Creator Platform". It is the product name the client agreed to, and every title already ends with it. Adding the full name would push titles past what search results show.
- **Copyright line:** "© 2026 AIC", unchanged. The legal name is question 11.
- **Terms of use and Privacy:** "AIC Creator Platform" and "the AIC team", unchanged. Legal pages never name AI Creator Accelerator as the party to the terms.
- **Body copy:** "the AIC team", "Sign in to AIC", "Request access to AIC", the hero and every heading.
- **Inside the app:** every admin, brand and creator screen, plus the Discord sender "AIC" and the key prefix "aic_live_". The app is the white-label product. Its names are the tokens "Product name" and "Short name", so the full name never appears in product screens.
- **Email subjects and sender name:** unchanged ("Reset your AIC password", "You're invited to Haverly Skin on AIC"). The sender display name is "AIC Creator Platform".

### 2. Alt text for site/assets/brand/

| File | What it shows | Where it is used | Alt |
|---|---|---|---|
| aic-lockup-1200.webp, aic-lockup-600.webp, aic-lockup-320.webp, aic-lockup-600.png | The mark over "AI CREATOR ACCELERATOR", on its own navy ground with soft edges | Home request access band (600, at 240px); email header row (320, PNG fallback) | "AI Creator Accelerator" |
| aic-mark-64.webp, aic-mark-128.webp, aic-mark-256.webp, aic-mark-512.webp, aic-mark-512.png | The mark alone, on a square navy tile | Next to the typeset "AIC": public headers, sidebars, app top bars, footer, the White-label preview | "" (the text beside it names it, so screen readers don't hear the name twice) |
| The same mark files, if one is ever used with no name beside it (for example as the only content of a home link) | | | "AIC Creator Platform" |
| aic-mark-feather-512.webp | The mark alone, with feathered edges and no hard tile | Not placed in any page yet | "" when it sits beside the name or decorates a band; "AIC Creator Platform" if it stands alone |
| favicon.ico, favicon-32.png, apple-touch-icon.png, icon-192.png, icon-512.png | The mark as browser and phone icons | `<link rel="icon">` and `apple-touch-icon` | No alt. These are not `<img>` elements; the page title names the site. If a web manifest is added: name "AIC Creator Platform", short_name "AIC". |

- Never write "logo" or describe the network of nodes in the alt text. Readers need the name, not the picture.
- The header link around the mark tile and "AIC Creator Platform" takes its name from that visible text. No aria-label, so the spoken name matches what is on screen. App top bars keep the "Creator Platform" screen-reader text from rebrand-handover.md step 4.

### 3. White-label settings, fields as they stand (replaced in place)
- Logo: "aic-mark-512.png", with the mark tile and the typeset "AIC" in the preview
- Main colour: #0E1752. Accent colour: #1093FF. These are the rebranded tokens in design/tokens.css. The old Pine values (#14432F, #4CC38A) are retired.
- Product name "AIC Creator Platform" and Short name "AIC" are unchanged.

### 4. ManyChat rebalance across Winter glow, Holiday sets and Retinol launch

**The problem (checkpoint 3 follow-up).** Winter glow's placements tab held 4,962 of Haverly Skin's 7,202 ManyChat clicks. That left the smaller Holiday sets and Retinol launch creators with almost none, so their ManyChat links showed very few clicks against several purchases. For example, Grace Mwangi had 40 clicks and 10 purchases, Kit Marsden 12 clicks and 1 purchase, and Poppy Hart 8 clicks and 2 purchases.

**What moved.** Only clicks moved, and only within each creator, from one placement to another. Purchases and final sales on every link are unchanged.
- Winter glow: 705 ManyChat clicks moved to link-in-bio and Facebook bio button, all from creators outside the leaderboard.
- Holiday sets and Retinol launch: 535 and 170 clicks moved the other way, into ManyChat.

**What did not change:**
- Haverly Skin's placement totals (PLACES): 7,202 ManyChat, 6,631 link-in-bio, 4,587 Facebook bio button.
- Each campaign's clicks: Winter glow 11,262, Holiday sets 5,333, Retinol launch 1,825.
- Every creator's 30-day clicks, purchases, final sales and settling. The brand creators table and the campaign Creators tabs need no change.
- The eight leaderboard creators' links (global.js) and Yara Haddad, Clara Voss and Amara Eze's links, which are also on Admin tracking links.
- The overview foot line ("$1.79 … $1.36"), the brand placements page and Brand tracking links page 1.

**Placements tabs, new clicks and sales per click** (edited in place)

| Campaign | ManyChat | Link-in-bio | Facebook bio button |
|---|---|---|---|
| Winter glow | 4,962 → 4,257, $1.63 → $1.90 | 3,904 → 4,256, $1.66 → $1.52 | 2,396 → 2,749, $1.82 → $1.58 |
| Holiday sets | 1,706 → 2,241, $2.54 → $1.93 | 1,959 → 1,698, $1.15 → $1.33 | 1,668 → 1,394, $1.15 → $1.38 |
| Retinol launch | 534 → 704, $0.82 → $0.62 | 768 → 677, $0.38 → $0.43 | 523 → 444, $0.35 → $0.41 |

- Columns add up: 4,257 + 2,241 + 704 = 7,202; 4,256 + 1,698 + 677 = 6,631; 2,749 + 1,394 + 444 = 4,587.
- Rows add up: 11,262, 5,333 and 1,825.

**Per creator, clicks as ManyChat / link-in-bio / Facebook bio button** (old → new; each creator's total unchanged)

| Creator | Campaign | Old | New |
|---|---|---|---|
| Hollis Grant | Winter glow | 251 / 142 / 75 | 112 / 212 / 144 |
| Mei Tanaka | Winter glow | 208 / 121 / 73 | 84 / 183 / 135 |
| Callie Ross | Winter glow | 176 / 175 between the other two | 70 / 281 between the other two |
| Dev Malhotra | Winter glow | 171 / 141 between the other two | 70 / 242 between the other two |
| Grace Mwangi | Holiday sets | 40 / 196 / 216 | 142 / 146 / 164 |
| Iris Fenn | Holiday sets | 34 / 160 / 177 | 124 / 116 / 131 |
| Femi Lawal | Holiday sets | 28 / 140 / 150 | 110 / 100 / 108 |
| Sienna Doyle | Holiday sets | 24 / 118 / 132 | 88 / 88 / 98 |
| Rosa Nguyen | Holiday sets | 20 / 104 / 112 | 72 / 78 / 86 |
| Hattie Lowe | Holiday sets | 18 / 90 / 93 | 68 / 66 / 67 |
| Mara Quill | Holiday sets | 14 / 78 / 80 | 57 / 57 / 58 |
| Ines Duarte | Holiday sets | 10 / 72 / 76 | 42 / 56 / 60 |
| Poppy Hart | Holiday sets | 8 / 71 / 57 | 28 / 61 / 47 |
| Lucy Penhall | Retinol launch | 20 / 120 / 92 | 64 / 98 / 70 |
| Noor Saleh | Retinol launch | 16 / 100 / 80 | 58 / 78 / 60 |
| Kit Marsden | Retinol launch | 12 / 85 / 65 | 70 / 55 / 37 |
| Tess Galloway | Retinol launch | 10 / 70 / 51 | 24 / 63 / 44 |
| Abby Shaw | Retinol launch | 8 / 50 / 45 | 20 / 40 / 43 |

- The tracking links tables changed to match. Within the $0.00 rows, ties still sort by clicks, so on Holiday sets page 2 the order is now Poppy Hart link-in-bio (61), Ines Duarte Facebook bio button (60), Mara Quill link-in-bio (57). On Retinol launch, Tess Galloway's Facebook bio button (44) moves onto page 1, and Kit Marsden's Facebook bio button (37) moves to page 2.

**Winter glow links not yet written** (pages 2 and 3 of its 54 links). If they are written, they must add up to these figures:
- Hollis Grant, Facebook bio button: 144 clicks, 2 purchases, $96.35.
- Mei Tanaka, Facebook bio button: 135 clicks, 2 purchases, $107.15.
- Callie Ross, link-in-bio and Facebook bio button together: 281 clicks.
- Dev Malhotra, link-in-bio and Facebook bio button together: 242 clicks.
- The other nine creators (Esme Calder, Tobi Adebayo, Wren Hadley, Louisa Park, Farah Siddiqui, June Okoro, Bea Lindholm, Carmen Vidal, Nell Ashby): 227 ManyChat clicks between them, carrying 16 purchases and $870.85. Their link-in-bio and Facebook bio button links share the other 1,204 clicks.

**Purchases per 100 clicks, now**
- ManyChat, leaderboard creators: 2.2 (Jade Okafor) to 4.3 (Imani Brooks).
- ManyChat, other Winter glow and Holiday sets creators: 6.8 to 7.4. Before, this ran from 3.2 to 25.
- ManyChat, Retinol launch: 1.0 to 1.7, with Tess Galloway and Abby Shaw at 0. The campaign started Nov 17, so only two of its days are final.
- Link-in-bio and Facebook bio button, other creators: 1.3 to 3.5 in Winter glow and Holiday sets, 0 to 2.3 in Retinol launch.

**What is still uneven, and why.** Creators outside the leaderboard convert on ManyChat at about 7 per 100 clicks, against 2 to 4 for the leaderboard creators. The totals force it:
- Haverly Skin has 7,202 ManyChat clicks in all, and the leaderboard creators plus Yara, Clara and Amara hold 5,672 of them.
- That leaves 1,530 clicks for the other 27 creators, who hold 95 final ManyChat purchases between them.
- Evening it out further would mean changing PLACES or the leaderboard in global.js, which are built totals. I left them alone.
- The spread is now even across those 27 creators, so no single link stands out.

**Build.** Rerun the table pipeline for the Winter glow, Holiday sets and Retinol launch tabs. global.js does not change.

### Add to the swap list
- The footer and email brand line, "AIC Creator Platform, from AI Creator Accelerator", until the client confirms how the names are used (question 24).
- The lockup alt text, "AI Creator Accelerator", for as long as the lockup is the JPEG crop.
- The rebalanced per-link clicks in the three campaign tabs.

### Questions for the client (added)
23. **Logo files.** Please send a transparent PNG or SVG of the logo, the mark on its own, and the wordmark font name.
24. **Names.** The public footer and the emails read "AIC Creator Platform, from AI Creator Accelerator". Everything else, including the app, says "AIC". Is that how you want the two names used, given the platform will also be sold to other brands and agencies under their own names? The company's legal name for the copyright line is still question 11.

### What I left out, and why
- **The company's legal name.** It is unknown, so "AI Creator Accelerator" never appears as an entity, in the copyright line or in Terms and Privacy.
- **Anything about AI Creator Accelerator as a business:** what it does beyond the platform, where it is, when it started. The logo gives only the name, so nothing describes the company.
- **The full name in page titles, headings and app screens,** for the reasons in part 1.
- **The email sender address and the lockup's absolute URL.** Both need AIC's domain, which the client hasn't given (rebrand note 5).
- **A web manifest.** None exists. The name values above are only for if one is added.

### What changed in this file
- **Replaced in place:**
  - "How to read this file": "Never spell out what AIC stands for (ruling 2)" became the AI Creator Accelerator rule, pointing here.
  - Home meta description: it was "Tracking links for every creator, campaign and placement. Amazon sales sync on their own, and every monthly statement shows what is final and what is still settling." It is now the line in part 1.
  - Footer line: it was "AIC Creator Platform. Creator attribution for Amazon brands, from the tracking link to the monthly statement." It is now the line in part 1.
  - White-label fields: the Logo value, and the colours #14432F and #4CC38A, which became #0E1752 and #1093FF.
  - Winter glow: the Placements tab, plus six rows on Tracking links page 1 (ManyChat for Hollis Grant, Mei Tanaka, Callie Ross and Dev Malhotra; link-in-bio for Hollis Grant and Mei Tanaka).
  - Holiday sets: the Placements tab, and clicks on all 27 links of the nine creators outside the leaderboard, in both tables.
  - Retinol launch: the Placements tab, and clicks on the 15 links of Lucy Penhall, Noor Saleh, Kit Marsden, Tess Galloway and Abby Shaw, including the page 2 line.
  - The (a2) Chief Officer note on the ManyChat squeeze is marked done.
- **Added:** where the full name goes (part 1); alt text for every file in site/assets/brand/ (part 2); the email foot line and sender name; the figures any future Winter glow link rows must add up to; three swap list items; questions 23 and 24.
- **Unchanged:** the copyright line "© 2026 AIC", page titles, og:site_name, Terms and Privacy, every app screen's naming, every purchase and sales figure, and every total.

---

## Update 2026-12-03 (5): checkpoint 3 final, section (a) copy

Copywriter, 2026-12-03. Sources: build/checkpoint-3-final-notes.md (a3, a4, a9), this file, site/data/creators.json, and the current apply.html and onboarding-brand.html side cards. This covers only the copy those three notes ask for. The Loom videos and the Lens and lens-staging links were not opened.

### (a4) Brand onboarding: the right-hand card (onboarding-brand.html)
- Card heading, in the slot that now says "Overview": "Your overview, once Amazon Ads is connected"
- No full stop. Sentence case, not caps: at this length the caps style would run to two lines on the card.
- Everything under it stays as it is: "Final sales from creators", "$28,346.25", the settling line and "Sales by placement". The heading tells the reader these are the figures the overview shows after step 2, not sales already synced.
- The side column stays aria-hidden, as now. The step copy on the left already explains the connection, so screen readers lose nothing.

### (a3) Creator application: the side card's chip (apply.html)
- Replacement for "Invite accepted": "Once you're approved"
- Same caps slot. It turns the card into what comes after the application, which the page intro already says in its own words: "Once you're approved, you can be invited to brand campaigns and get a tracking link for each placement you use." The card under it shows exactly that: Imani in Winter glow, with her ManyChat link and rate.
- It is optional. If the Developer would rather drop the chip, the card reads fine without it, because the "Joined Winter glow" pill carries the meaning on its own.

### (a9) Admin creators: social accounts on each Applied side sheet (admin-creators.html)
- New row in the sheet head's rows, first, in the place of the hidden Email row: label "Social accounts".
- Value: the applicant's platforms and follower counts, biggest audience first, comma-separated, as in the Applications table. Every figure below is already in this file ("Admin: applications"). None is new.

| Applicant | Social accounts |
|---|---|
| Celia Bramwell | Instagram 31.4K, TikTok 12.9K |
| Odette Lambert | Instagram 18.6K, Facebook 6.2K |
| Malik Haynes | TikTok 54.3K, Instagram 22.1K |
| Freya Holm | Instagram 9.8K |
| Lucia Romero | Instagram 27.5K, YouTube 4.1K |
| Dara Whitfield | Facebook 15.4K, Instagram 11.2K |

- Screen readers hear the row as it reads; "K" needs no expansion, as on the Applications page.
- The Email row stays hidden on Applied sheets, as built. Removing the double rule is a build fix, not copy.
- Active and Invited sheets don't get this row. Only Imani has social accounts in this file, and her row opens her full profile.

### Add to the swap list
- Nothing new. The six applicants' follower counts are already stand-ins from "Update 2026-12-03 (2)".

### Questions for the client (added)
- None.

### What I left out, and why
- **Social accounts for Active and Invited creators.** No figures exist for them beyond Imani's, and the note asks only for Applied sheets. Adding them would mean inventing 29 sets of counts.
- **Any line about how long review takes or when invites arrive.** The client hasn't said, so neither card promises a time.

### What changed in this file
- **Added:** this section only. Nothing above it was edited.
