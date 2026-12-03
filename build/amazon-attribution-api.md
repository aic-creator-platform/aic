# Amazon Attribution API: link generation, access, fallback

Researched 2026-12-03 for the client's question about self-service creator links. Facts below come from Amazon's own API docs and the Attribution OpenAPI spec (sources at the end). Anything not from Amazon is marked.

## The client's question (2026-12-03, pasted by Varun)
- AIC has confirmed it needs Amazon Ads API approval for the platform to integrate with Amazon Attribution.
- Can creators log in and generate their own unique Amazon Attribution links, with nobody creating links by hand in Amazon? Which endpoint and permissions support it?
- AIC wants to start the API partner approval now and asked for everything needed to apply under AIC's business account.
- If approval is slow, can Amazon-generated links be imported for now?
- Self-service link generation is "one of the most important features"; they want it confirmed as technically supported and in the agreed scope.

## Answer: yes, supported
Amazon's how-to guide describes exactly this flow:
- "To prepare your non-macro tags for implementation, you first retrieve the non-macro template tag of the advertiser by calling the nonMacroTemplateTag endpoint and then your system can fill in the template values for the aa_campaignid, aa_adgroupid, and aa_creativeid URL parameters each time it needs to create a new tag."
- "Amazon Attribution will automatically create an Amazon Attribution campaign, ad group, and creative using the values from the aa_campaignid, aa_adgroupid, and aa_creativeid parameters."
- Tags can go anywhere that produces a valid click to an Amazon product detail page or Store page, including organic posts ("appended to a landing page URL used organically in a blog post or email").

Scope: the agreed offer already says the platform "creates a unique Amazon Attribution tag for each creator, brand, campaign and placement, and that tag is the creator's tracking link" (brief.md section 2, item 1).

## Endpoints and permissions
- Auth: Login with Amazon OAuth, authorization code grant. Scope `advertising::campaign_management` (Amazon lists it for the Amazon Attribution API). Consent URL prefix by region: NA https://www.amazon.com/ap/oa, EU https://eu.account.amazon.com/ap/oa, FE https://apac.account.amazon.com/ap/oa.
- Headers on every Attribution call: `Authorization: Bearer <token>`, `Amazon-Advertising-API-ClientId` (AIC's LwA client ID), `Amazon-Advertising-API-Scope` (the brand's profile ID).
- `GET /v2/profiles`: the brand's advertiser profiles. Filter out legacy profiles with subType AMAZON_ATTRIBUTION.
- `GET /attribution/publishers`: the publisher list (id, name, macroEnabled). The same for every advertiser. Missing publisher: ads-api-support@amazon.com.
- `GET /attribution/tags/nonMacroTemplateTag?publisherIds=...&advertiserIds=...`: the template we fill in for creator links. Amazon: "Calling a tag-retrieval endpoint is a mandatory step required to enable measurement for each profile you plan to work with."
- `GET /attribution/tags/macroTag`: only for paid ads on macro publishers (Google Ads, Facebook, Microsoft Ads, Pinterest). Not needed for creator links.
- `POST /attribution/report`: reportType PERFORMANCE (groupBy CAMPAIGN, ADGROUP or CREATIVE, default CREATIVE; last 13 months) or PRODUCTS (ad group level, ASIN rows, last 90 days, top 100 products per campaign). count max 5000, paged with cursorId.
- Performance metrics: Click-throughs, attributedDetailPageViewsClicks14d, attributedAddToCartClicks14d, attributedPurchases14d, unitsSold14d, attributedSales14d, plus "Total" (promoted plus brand halo) versions and brb_bonus_amount.
- `GET /attribution/advertisers`: Amazon says it "will be deprecated in a future version"; avoid.
- Eligibility (Attribution API overview): "professional seller brand owners enrolled in Amazon Brand Registry and vendors" in US, Canada, Mexico, UK, Germany, France, Italy, Spain and Netherlands.

## Proposed tag scheme (our design, not Amazon's)
- aa_campaignid = AIC campaign, unique per brand and marketplace (Amazon: "aa_campaignid values must be unique per account. Do not re-use the same campaign id among multiple advertisers or across multiple markets.")
- aa_adgroupid = creator within that campaign.
- aa_creativeid = placement (ManyChat, Facebook bio button, link-in-bio), plus the product when a campaign has several.
- Then reports grouped by ADGROUP give creator totals, and by CREATIVE give creator by placement.

## Amazon rules that affect the build and the UI
1. Fewer than 10 clicks: "Amazon Attribution will mask data for any reporting row representing a tag or group of tags with < 10 clicks over its lifetime ... masked rows will show metric values as zero." A new creator, or one placement with little traffic, shows zeros until it passes 10 lifetime clicks. Ad group (creator) rows pass the threshold sooner than creative (placement) rows. The dashboards need a labelled state for this; nothing in the current build shows it.
2. Delays and restatements: "Clicks may take up to 24 hours to appear, and conversions may take up to 48 hours." "Amazon updates Amazon Attribution reporting at least once per day and performs historical restatements every 1, 7, and 28 days to ensure reporting is updated with the most recent conversions and takes into account returns or refunds. We recommend that you retrieve the last 30 days of reporting each day."
   - This conflicts with the offer's line, used in content/copy.md (lines 20 to 22, 159, 335): "Amazon Attribution reports purchases and sales but not returns". Question for Varun and the client before launch.
   - It also means figures can still move until day 28, beyond the 14-day settling window the UI shows.
3. One landing page per tag: "the same tag cannot be used across more than one landing page URL." A creator promoting two products needs two links. Changing a live link's product means a new tag with a new creative ID.
4. Values for aa_campaignid, aa_adgroupid and aa_creativeid: at most 255 characters, and none of / & = # ? + ' " % $, even URL-escaped.
5. Remove any existing ref_ or tag parameters from the product URL before adding the Attribution tag.
6. Console tags and API tags stay separate: "Do not modify tags created in the Amazon Ads console for use with the API and do not try to use API tags to add new tags to a campaign created in the Amazon Ads console."
7. Attribution is 14-day last click: "the last-clicked tag in the 14-day window gets full credit."

## What AIC needs to apply (Amazon's onboarding steps for a Partner)
1. A shared company email. Amazon ties API access to the email used for the developer account, and "once you are approved for API access and accept the license agreement you cannot change the LwA application associated with this email." Amazon allows "one client ID per company".
2. Amazon Developer account at developer.amazon.com with that email.
3. Login with Amazon security profile (Developer Console, Login with Amazon, Create a New Security Profile): Security Profile Name, Description, Consent Privacy Notice URL. The privacy URL is "displayed as a link on the LwA authorization site that advertisers will visit". Later: Allowed Return URLs (the platform's OAuth callback). Free, no approval needed.
4. Register AIC in the Amazon Ads Partner Network (advertising.amazon.com/partners/network). Amazon: the person who registers is "the representative of your organization authorized to accept the Partner Network terms and conditions".
5. Partner Network Console: API Applications, Request API Access, Advertising API tab, application form. The form "includes questions about how your business intends to use the Amazon Ads API, as well as information about the Amazon Ads API License Agreement and the Data Protection Policy." At the bottom, link the LwA app from step 3.
6. Review: Amazon says "Application approval may take up to 1 business day." A third-party blog (unified.to) says tool provider reviews "can take several weeks"; not confirmed by Amazon.
7. After approval: assign API access to the LwA app (step 3 of Amazon's onboarding). Amazon warns to read that step before clicking the links in the approval email.
8. No fees: "There are no additional fees from Amazon Ads to use the API."

## Interim fallback (if approval is slow)
- In the Amazon Ads console a brand can create Attribution campaigns and ad groups by hand. Each ad group gets one tag, and the guide says "You can download all tags in a CSV file". AIC can import that file and assign each tag to a creator and placement.
- Reports can be downloaded from the console (the guide says as Excel files) and uploaded to AIC for the numbers.
- Limits: tag creation in the console is manual for organic links (the guide summary says bulk upload is only for Google search and Facebook/Instagram ad campaigns; not read verbatim). Console tags can't be mixed into API campaigns, so creators move to platform-made links once the API is live.
- The agreed offer doesn't mention an import. Varun decides whether it's included or quoted.

## Sources
- Amazon Attribution API how-to: https://advertising.amazon.com/API/docs/en-us/guides/amazon-attribution/how-to
- Amazon Attribution API overview: https://advertising.amazon.com/API/docs/en-us/guides/amazon-attribution/overview
- Get started with the Amazon Attribution API: https://advertising.amazon.com/API/docs/en-us/guides/amazon-attribution/get-started
- Amazon Attribution OpenAPI spec: https://d1y2lf8k3vrkfu.cloudfront.net/openapi/en-us/dest/AmazonAttribution_prod_3p.json
- Onboarding overview: https://advertising.amazon.com/API/docs/en-us/guides/onboarding/overview
- Create a Login with Amazon application: https://advertising.amazon.com/API/docs/en-us/guides/onboarding/create-lwa-app
- Apply for API access: https://advertising.amazon.com/API/docs/en-us/guides/onboarding/apply-for-access
- Create an authorization grant: https://advertising.amazon.com/API/docs/en-us/guides/get-started/create-authorization-grant
- Amazon Ads API page (fees, Partner route): https://advertising.amazon.com/about-api
- Partner Network: https://advertising.amazon.com/partners/network
- Basics of Amazon Attribution (console tags and reports): https://advertising.amazon.com/library/guides/basics-of-amazon-attribution
- Third party, unverified: https://unified.to/blog/how_to_get_your_amazon_ads_api_key
