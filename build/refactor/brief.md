# Stage 12b brief: make the AIC app idiomatic React

Varun's ruling, 2026-12-03: the Next.js port (stage 12) has the right outer structure, but the screens' interactivity is the old static site's JavaScript wrapped in React. Clean it up so the code reads the way a strong React developer would write it, before the backend (stage 13) is wired in.

This is a refactor, not a redesign. Every page, state, interaction and word must look and behave exactly as the app does now.

## Where things stand (projects/essarnooristani/platform/)
- Next.js 16.5 App Router, React 19.3, TypeScript 6.0.3 (pinned: eslint-config-next supports TypeScript below 6.1).
- Varun approved these dev tools, already installed: eslint 9, eslint-config-next 16.5, prettier 3, @playwright/test 1.65 with its Chromium. eslint.config.mjs exists (Next core-web-vitals plus TypeScript rules); `eslint .` reports 122 problems today.
- Install nothing else. If something seems to need another package, write the request and the reason in build/refactor/requests.md and work around it.
- What's sound and stays: route groups and per-role layouts, lib/types.ts, the lib/data query functions (signatures kept), lib/actions, lib/auth, lib/routes, app/globals.css and its class names.
- What has to change:
  - lib/behaviours/ (about 2,200 lines) and the generic `<Hook use="...">` wrapper in components/client/Hook.tsx. They mutate the DOM directly: setAttribute 60 times, innerHTML 42 times, class toggles, data-* selectors, an event bus.
  - There is no useState anywhere.
  - Page files were machine-converted from HTML: long lines, `{" "}` spacers, a 420-line Home page, and "Ported from site/... convert.py" headers.
  - A few dangerouslySetInnerHTML `<template>` tricks (social row, CSV source).

## Target
- State lives in React:
  - useState or useReducer in the component that owns the interaction.
  - Context only for what is truly shared: the date range, the toast, open panels.
  - URL search params where the app already uses them (?view=, ?page=, ?step=, hash views).
  - Derive values during render, with no duplicated state.
- No direct DOM mutation. No innerHTML, no querySelector for behaviour, no data-* attributes used as behaviour hooks, no global event bus. Refs only for focus, measuring, native `<dialog>` showModal and the like.
- Keep client components as small and low in the tree as possible; static parts stay server components. Data flows from lib/data into props.
- Components to build (each typed, readable and reused everywhere it applies):
  - toast provider and useToast (this keeps the stage 12 race fix by design)
  - Dialog on native `<dialog>`, with focus trap and return
  - SideSheet
  - Tabs
  - DataTable with sort, filter, pagination and bulk select
  - useCopyToClipboard
  - CSV export built from data (no `<template>`)
  - DateRange context and picker
  - top bar panels (search, notifications, account)
  - the Final / Settling / Projected figure and toggle
  - the SVG chart rendered by React from data, with pointer and keyboard scrub
  - funnel tiles, placements and the top creators board
  - the 14-day window bar
  - onboarding steppers
  - the social accounts rows (add and remove through state)
  - the creator tab bar and the drawer
  - sign-in routing
  - the Home hero sequence, counter strip and creator marquee (timers in effects, reduced motion respected)
- Pages become readable composition: split Home and other long pages into section components under components/ or a co-located _components/ folder. Drop the `{" "}` spacers wherever they don't affect rendering, and remove the convert.py headers.
- A small `cx()` helper for class names is fine. Don't change CSS, class names or markup structure in ways that change rendering.
- If an inline head script is still needed (for example to avoid a flash before hydration), keep it minimal and explain why in one comment.
- Delete lib/behaviours/, components/client/Hook.tsx and every helper that only they used.

## Tooling
- `.prettierrc` with printWidth 120, single quotes and semicolons, plus `.prettierignore`. Format everything.
- package.json scripts:
  - `lint` (eslint .)
  - `format` and `format:check`
  - `typecheck` (tsc --noEmit)
  - `test:e2e` (playwright test)
  - `check` (typecheck, lint, format:check, build)
- ESLint must end with zero errors and zero warnings. Fix the code; don't switch rules off, unless one is wrong for a specific line, in which case explain it in a one-line comment.
- Playwright Test in tests/e2e/, with playwright.config.ts starting `npm run start` on a free port through webServer. Tests:
  - every route renders with no console errors or hydration warnings at 1440x900 and 390x844
  - brand overview: the Final / Settling / Projected figures add up; chart keyboard scrub; date range changes the figures
  - tables: sort, filter and pagination
  - a side sheet opens and closes and returns focus
  - a dialog opens, traps focus and closes
  - copy a link (grant clipboard permissions in the test context)
  - Export CSV downloads a file with the expected header
  - sign-in routes all three roles
  - both onboarding steppers
  - the sync "Retry now" toast stays up its full time with no empty toast
  - the creator tab bar navigates

## Gate (no change a visitor can see)
1. Before changing any code: build the current app and capture a baseline in build/refactor/baseline/: every route at 1440 and 390 (reduced motion, scrollbar hidden), plus the key interaction states. Read evals/lessons.md first.
2. After the refactor, compare every capture pixel for pixel. Fix every difference, or list it with a reason in build/refactor/report.md.
   - build/port/parity.py and build/port/interactions.py can help. The old static site is still in ../site/ for now.
3. `npm run check` and `npm run test:e2e` pass. Zero console errors or hydration warnings on every route.

## Order (resumable through build/refactor/progress.md)
1. Tooling and scripts, the baseline captures, and a first e2e suite run against the current app (so the tests are proven before the refactor).
2. Shared pieces: toast, dialog, sheet, tabs, table, copy, CSV, date range context, panels.
3. Chrome (admin, brand and creator layouts, top bar, drawer, tab bar).
4. Brand screens, then creator, then admin, then public and Home, then onboarding and sign-in. After each group: check, e2e, and the parity compare for that group.
5. Remove lib/behaviours, Hook and the dead helpers. Update platform/README.md (structure, scripts, "to change X, edit Y") and add a short docs/architecture.md: where state lives, the component map, where stage 13 plugs in.
6. Full gate.

## Rules
- Studio hard rules: no git, no deploys, no installs beyond the ones listed, never npx (use npm scripts or node_modules/.bin).
- Read only this project's folder inside projects/. Never open the Lens links or the client's Looms.
- Write without em dashes, in code comments and docs too. No AI attribution anywhere.
- If you delegate, run subagents in the foreground.
- Keep scratch files in build/refactor/. Stop every server you start: if `npm run start` leaves node.exe listening, confirm with curl that the port serves the AIC app, then taskkill that PID.
- Log the run in projects/essarnooristani/review-log.md (agent, model, effort, outcome).
- Final message: what changed, the gate results, open differences, and anything stage 13 needs to know.
