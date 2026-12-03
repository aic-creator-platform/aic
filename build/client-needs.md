# What we need from the client (backend and Amazon), 2026-12-03

Varun ruled on 2026-12-03 that the studio builds the backend too, and that the app is a Next.js project, not static HTML pages. This list covers what the client must give or decide for that work. Questions 1 to 24 in content/copy.md are still open as well.

## Amazon connection
1. Start the Amazon Ads API application now (steps in build/amazon-attribution-api.md). Once the Login with Amazon security profile exists, add Varun as a user in the Amazon Developer Console.
2. One real test brand for development: Brand Registry, eligible for Amazon Attribution, in the launch marketplace, willing to connect its Amazon Ads account to the development build, with one product to link. Amazon shows clicks after up to 24 hours, sales after up to 48 hours, and zeros for links under 10 clicks, so it needs to be connected several days before the 15 Dec handover.
3. Placements and platforms: which app each placement runs on (ManyChat on Instagram, Facebook Messenger or both; link-in-bio on which platforms). Each link is tagged to an Amazon publisher.
4. Commission base: pay on sales of the linked product only, or also on "brand halo" sales (other products from the same brand bought after the click)? Amazon reports both.
5. Returns and locking: Amazon's docs say figures are revised at 1, 7 and 28 days and take returns into account, while the offer says refunds are admin adjustments. Should a month lock only after Amazon's 28-day revision? (Links to copy.md question 3.)
6. Existing Attribution links: do any brands already use Amazon Attribution links that creators share today? They keep working, but Amazon keeps them separate from links made through the API.

## Accounts AIC owns (the offer: AIC owns "the source code, GitHub repository, database, hosting, and infrastructure")
7. A GitHub organisation for the repo, with Varun invited.
8. Hosting and database accounts in AIC's name and billing. Studio recommendation: Vercel for the app and the daily Amazon sync, with a managed Postgres database. Needs AIC's OK on the monthly cost.
9. AIC's domain and DNS access: the app's address, the Amazon return URL, the privacy page and email sending all depend on it.
10. Email sending: the sender address for invites and reports, and DNS records for an email service account in AIC's name.
11. Discord: the server and the webhook URL for each channel (applications, onboarding, sync alerts).
12. Privacy policy live on AIC's domain before the Amazon application, because Amazon shows its URL on the consent screen brands see. (Links to copy.md question 11.)

## Business data and rules
13. Launch data: a spreadsheet of the 10 brands and 200 creators, with names, emails, social handles, commission percentage per placement and retainers, to import.
14. Admin users: names and emails of the AIC team who get admin access.
15. Timezone and currency for statement months and report emails, and which day the weekly email goes out.
16. Payout export: which file format the payout method needs (for example PayPal, Wise or bank columns). (Links to copy.md question 4.)
17. Subscription hooks: is billing live at launch (which provider and which plans), or only prepared for later?
18. Brand API keys: what brands use them for, which data they can read, and whether read-only is enough.
19. White-label at launch: only swappable name, logo and colours, or also a custom domain per agency?

## Still open from before
- content/copy.md questions 1 to 24. The backend needs these answered: 3, 4, 5, 10, 12, 13, 14, 17, 18, 19, 20, 21, 22. Question 11 (privacy policy) is now urgent because of item 12.
- The Lens Loom walkthroughs (Varun to watch) and the screenshots the client offered.
