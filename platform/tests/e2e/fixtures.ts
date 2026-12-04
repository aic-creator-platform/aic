/* The suite's `test` and `expect`. Every page.goto also waits until React has hydrated the page, so a click can
   never land before its handler exists. A full parallel run can click sooner than any person would.

   Every page.goto to /admin, /brand or /creator first signs in as that area's stand-in account (the aic_role and
   aic_user cookies proxy.ts reads), so each spec opens its screen as the right role. A spec that sets its own
   session (access.spec.ts) turns that off with test.use({ autoSession: false }). */
import { test as base, expect, type BrowserContext } from '@playwright/test';

type Role = 'admin' | 'brand' | 'creator';

export const SESSIONS: Record<Role, string> = {
  admin: 'lee@aic.example',
  brand: 'ana@haverly.example',
  creator: 'imani@mail.example',
};

/** put a signed-in session for a role on the context (the same cookies the sign-in form sets) */
export async function signInAs(context: BrowserContext, baseURL: string, role: Role, email = SESSIONS[role]) {
  await context.addCookies([
    { name: 'aic_role', value: role, url: baseURL, sameSite: 'Lax' },
    { name: 'aic_user', value: encodeURIComponent(email), url: baseURL, sameSite: 'Lax' },
  ]);
}

function areaOf(url: string): Role | null {
  const path = url.startsWith('http') ? new URL(url).pathname : url;
  const m = /^\/(admin|brand|creator)(?:\/|$|\?|#)/.exec(path);
  return m ? (m[1] as Role) : null;
}

export const test = base.extend<{ autoSession: boolean }>({
  autoSession: [true, { option: true }],
  page: async ({ page, autoSession, baseURL }, run) => {
    const goto = page.goto.bind(page);
    page.goto = async (url, options) => {
      const role = autoSession ? areaOf(url) : null;
      if (role) await signInAs(page.context(), baseURL ?? new URL(page.url()).origin, role);
      const response = await goto(url, options);
      /* React puts its props key on <body> when it commits the hydrated root, after every control inside it */
      await page.waitForFunction(
        () => !!document.body && Object.keys(document.body).some((k) => k.startsWith('__reactProps$')),
      );
      return response;
    };
    await run(page);
  },
});

export { expect };
