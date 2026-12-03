# Stage 12 brief: port the AIC front end to Next.js

Varun's ruling, 2026-12-03: AIC Creator Platform is an app, not a website. It must be a Next.js project, not 39 standalone HTML pages. The studio will build the backend into this same project next (stage 13), so the structure must be ready for it.

This is a port, not a redesign. The approved design is projects/essarnooristani/site/ as it stands after checkpoint 3 final (Chief Officer approved, QA clean on 39 pages). Every page, every state, every interaction and every word must come across unchanged.

## Where
- The app lives in projects/essarnooristani/platform/. It already has package.json, .gitignore and node_modules: next 16.5, react 19.3, react-dom 19.3, typescript 7, @types/node, @types/react, @types/react-dom.
- Varun approved those packages only. Install nothing else. If you believe another package is needed, don't install it. Write the request and the reason in build/port/requests.md and work around it.
- Don't modify or delete anything in site/. It is the reference for parity until Varun approves retiring it.

## Stack and structure
- Next.js App Router, TypeScript, strict mode. Server components by default. Use "use client" only for components that need interaction.
- Routes. Write the final map, old file to new route, in build/port/route-map.md:
  - Public, in a (public) route group with the public header and footer layout: / (index), /request-access, /apply, /invite, /terms, /privacy.
  - Auth, in an (auth) group: /sign-in, /forgot-password, /reset-password.
  - /onboarding/brand and /onboarding/creator.
  - Admin, with one layout holding the admin chrome: /admin (overview), /admin/brands, /admin/brands/[id], /admin/creators, /admin/creators/[id], /admin/applications, /admin/campaigns, /admin/links, /admin/commissions, /admin/statements, /admin/statements/[id], /admin/reports, /admin/analytics, /admin/users, /admin/sync, /admin/settings.
  - Brand, with one layout: /brand (overview), /brand/campaigns, /brand/creators, /brand/placements, /brand/links, /brand/reports, /brand/settings.
  - Creator, with one layout including the 390 tab bar: /creator (overview), /creator/links, /creator/statements, /creator/profile.
  - app/not-found.tsx for the 404 page.
  - Every internal link points to the new routes. Where the static site links many rows to one detail page, the [id] route renders that stand-in detail for the stand-in id, with the same behaviour as today.
- Components: components/ holds the shared pieces now in site/src/partials (chrome, sheets, dialogs, tiles, window-days, csv-export, social row, icon sprite and so on) as typed React components. Page bodies become page components that compose them.
- Data layer: lib/types.ts defines one type per entity: brand, campaign, creator, placement, tracking link, daily metric, statement, statement line, adjustment, user, application, notification. lib/data/ holds every stand-in figure, name and string that today lives in global.js, data/creators.json, data/copy-tables.json and the page bodies.
  - Pages get data only through async functions shaped like future backend queries, for example getBrandOverview(brandId, range) or listCreators(filters).
  - Stage 13 will swap these functions for database and Amazon calls without touching the pages. Mark each with a short comment saying it returns stand-in data.
- Sign-in routing by email domain (a stand-in today) moves to one function in lib/ that stage 13 replaces with real roles.
- Forms keep their designed next states. Each submits through one function in lib/actions/ that returns OK for now, so the backend plugs in there.
- Styles: move site/assets/global.css into app/globals.css, imported once in the root layout, with tokens unchanged in :root. Don't rewrite it in Tailwind or CSS modules. Parity comes first; splitting can come later.
- Fonts: self-host Host Grotesk and the Montserrat wordmark from public/fonts (next/font/local or the existing @font-face). Keep OFL.txt next to the files.
- Images: copy site/assets/images and assets/brand into public/. Keep the existing picture and srcset markup with plain img tags. Don't switch to next/image.
- Behaviour: port each part of global.js into the client component that owns that interaction. Don't query the whole document for selectors. Keep keyboard support, ARIA, focus handling, reduced motion and the clipboard and CSV download behaviour exactly as they are.
  - Includes: the Final / Settling / Projected toggle, chart scrub with arrow keys, side sheets, dialogs, top bar panels, date range, sort and filter, the creator tab bar, the Home hero sequence and the counter strip.
- Emails: the weekly and monthly email partials become components in emails/, used by the email preview dialog.
- Metadata: per-page title and description through the Next metadata API, taken from each page's meta comment. SITE_URL is still unknown, so set no metadataBase and invent no domain.
- Write platform/README.md covering quick start (npm run dev, npm run build, npm run start), the folder structure, where stage 13 plugs in (lib/data, lib/actions, the sign-in function), and a "to change X, edit Y" table like site/README.md. Add no AI attribution anywhere.

## Order of work (resumable)
Keep build/port/progress.md up to date so a rerun resumes where it stopped.
1. Scaffold: root layout, globals.css, fonts, public assets, lib/types.ts, the data layer, the icon sprite, the four layouts (public, auth, admin, brand, creator chrome).
2. Public and auth pages, then the 404 page.
3. Creator pages and creator onboarding.
4. Brand pages and brand onboarding.
5. Admin pages.
6. After each group: `npm run build` must pass with no type errors, then check parity for that group.

## Parity check (the gate)
- Read evals/lessons.md before taking any screenshots.
- Serve the static reference with `python -m http.server <port>` from site/.
- Serve the app with `npm run build` then `npm run start -- -p <port>`. Never use npx.
- Write a parity script in build/port/ (Playwright for Python is installed). It screenshots every route at 1440x900 and 390x844 on both servers, through the route map, and compares them. Report each page as match or differences found.
- Walk through each key interaction on both servers: the toggles, the sheets, the dialogs, the tab bar, copy a link, Export CSV, chart scrub, date range, the sign-in routing and the onboarding steppers.
- Fix every difference until all 39 pages match at both widths, or list each one you could not close, with a reason, in build/port/parity-report.md.
- Check the browser console on every route: zero errors and zero hydration warnings.
- No critic round is needed, because the design does not change.

## Rules
- Studio hard rules apply: no git commands, no deploys, no installs beyond the ones listed, never npx.
- Read only this project's folder inside projects/. Never open the Lens or lens-staging links or the client's Looms.
- Write without em dashes, in code comments and docs too.
- If you delegate, run subagents in the foreground.
- Delete any scratch screenshots you create outside build/port/ before you finish.
- Log your run in projects/essarnooristani/review-log.md: agent, model, effort, outcome.
- Final message: what was built, the route map location, the parity result per group, any open differences, and anything stage 13 needs to know.
