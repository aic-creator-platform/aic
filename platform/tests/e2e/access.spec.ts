/* Role access (R01): every role against every role area, signed out, sign in with ?next=, and sign out. */
import { expect, signInAs, test } from './fixtures';

test.use({ autoSession: false });

type Role = 'admin' | 'brand' | 'creator';

const HOME: Record<Role, string> = { admin: '/admin', brand: '/brand', creator: '/creator' };
const PAGES: Record<Role, string[]> = {
  admin: ['/admin', '/admin/users', '/admin/settings', '/admin/creators', '/admin/commissions'],
  brand: ['/brand', '/brand/settings', '/brand/creators'],
  creator: ['/creator', '/creator/profile', '/creator/statements'],
};
/* who may open which area: admins also open a brand's screens (the "as admin" view) */
const MAY: Record<Role, Role[]> = { admin: ['admin', 'brand'], brand: ['brand'], creator: ['creator'] };
const DENIED: Record<Role, RegExp> = {
  admin: /for AIC admins only/,
  brand: /for brand teams only/,
  creator: /for creators only/,
};

for (const role of ['admin', 'brand', 'creator'] as Role[]) {
  for (const area of ['admin', 'brand', 'creator'] as Role[]) {
    const allowed = MAY[role].includes(area);
    test(`${role} ${allowed ? 'opens' : 'is turned away from'} /${area}/*`, async ({ page, context, baseURL }) => {
      await signInAs(context, baseURL!, role);
      for (const path of PAGES[area]) {
        await page.goto(path);
        if (allowed) {
          await expect(page).toHaveURL(new RegExp(path.replace(/\//g, '\\/') + '$'));
        } else {
          /* proxy.ts answers with a redirect to the role's home, flagged; the toast then takes the flags off */
          const res = await context.request.get(path, { maxRedirects: 0 });
          expect(res.headers()['location']).toMatch(new RegExp(`${HOME[role]}\\?denied=1&for=${area}$`));
          await expect(page).toHaveURL(new RegExp(`${HOME[role]}(\\?denied=1&for=${area})?$`));
        }
      }
      if (!allowed) await expect(page.locator('.m-toast')).toHaveText(DENIED[area]);
    });
  }
}

test('a creator session never gets the users table, in the page or the response', async ({
  page,
  context,
  baseURL,
}) => {
  await signInAs(context, baseURL!, 'creator');
  const res = await context.request.get('/admin/users', { maxRedirects: 0 });
  expect([307, 308]).toContain(res.status());
  expect(await res.text()).not.toContain('talia@aic.example');
  await page.goto('/admin/users');
  await expect(page).toHaveURL(/\/creator(\?denied=1&for=admin)?$/);
  await expect(page.locator('.m-toast')).toHaveText(/for AIC admins only/);
  await expect(page.locator('.t-adminUsers')).toHaveCount(0);
  await expect(page.getByText('talia@aic.example')).toHaveCount(0);
});

test('signed out: any role area goes to sign in, which comes back to the page asked for', async ({ page }) => {
  await page.goto('/admin/users');
  await expect(page).toHaveURL(/\/sign-in\?next=%2Fadmin%2Fusers$/);
  await page.locator('#si-email').fill('lee@aic.example');
  await page.locator('#si-pw').fill('a-password');
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await expect(page).toHaveURL(/\/admin\/users$/);
  const cookies = await page.context().cookies();
  expect(cookies.find((c) => c.name === 'aic_role')?.value).toBe('admin');
  expect(cookies.find((c) => c.name === 'aic_user')?.value).toBe(encodeURIComponent('lee@aic.example'));
});

test('sign in ignores a ?next= the role may not open', async ({ page }) => {
  await page.goto('/sign-in?next=%2Fadmin%2Fusers');
  await page.locator('#si-email').fill('imani@mail.example');
  await page.locator('#si-pw').fill('a-password');
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await expect(page).toHaveURL(/\/creator$/);
});

test('sign out clears the session', async ({ page, context, baseURL }) => {
  await signInAs(context, baseURL!, 'brand');
  await page.goto('/sign-out');
  await expect(page).toHaveURL(/\/sign-in$/);
  expect((await context.cookies()).filter((c) => c.name.startsWith('aic_'))).toHaveLength(0);
  await page.goto('/brand');
  await expect(page).toHaveURL(/\/sign-in\?next=%2Fbrand$/);
});
