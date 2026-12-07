/* Signs each role in once through the real sign-in form and saves the session for the specs (fixtures.ts), then
   runs the job runner so statements and links exist for the screens. */
import { test as setup, expect } from '@playwright/test';

export const STATE = {
  admin: 'tests/e2e/.auth/admin.json',
  brand: 'tests/e2e/.auth/brand.json',
  creator: 'tests/e2e/.auth/creator.json',
} as const;

const PEOPLE = { admin: 'lee@aic.example', brand: 'ana@haverly.example', creator: 'imani@mail.example' } as const;

for (const role of ['admin', 'brand', 'creator'] as const) {
  setup('sign in as ' + role, async ({ page }) => {
    await page.goto('/sign-in');
    await page.fill('#si-email', PEOPLE[role]);
    await page.fill('#si-pw', process.env.SEED_PASSWORD || 'aic-local-2026');
    await page.click('button[type=submit]:has-text("Sign in")');
    await page.waitForURL('**/' + role);
    await expect(page.locator('main')).toBeVisible();
    await page.context().storageState({ path: STATE[role] });
  });
}

setup('run the background jobs once', async ({ request }) => {
  for (let i = 0; i < 3; i++) {
    const res = await request.post('/api/cron/jobs', {
      headers: { Authorization: 'Bearer ' + process.env.CRON_SECRET },
    });
    expect(res.ok()).toBe(true);
  }
});
