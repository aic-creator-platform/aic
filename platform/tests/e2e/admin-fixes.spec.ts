/* Agent A's admin fixes: Applications tabs (R06), commission rules (R07, R25), API keys behind the password (R04),
   the signed-in person (R03) and the in-shell 404 (R09). */
import { expect, test } from './fixtures';

test('Applications: a tab filters, its badge equals the rows, and a refresh keeps it', async ({ page }) => {
  await page.goto('/admin/applications');
  const rows = page.locator('table tbody tr:visible');
  await page.locator('.m-chips .a-chip', { hasText: 'Approved' }).click();
  await expect(page).toHaveURL(/\?tab=approved$/);
  await expect(rows).toHaveCount(3);
  await expect(page.locator('.m-chips .a-chip[aria-pressed="true"] .a-chip__count')).toHaveText('3');
  await page.reload();
  await expect(rows).toHaveCount(3);
});

test('Commission rules: any creator by 2 letters, one Save, history, unsaved warning', async ({ page }) => {
  await page.goto('/admin/commissions');
  await page.locator('#cr-pick').fill('te');
  await expect(page.locator('#cr-results li').first()).toBeVisible();
  await page.locator('#cr-pick').fill('tess');
  await page.locator('#cr-results li button').first().click();
  await expect(page.locator('.m-crForm h2')).toHaveText('Tess Galloway');
  await page.locator('#r-mc').fill('14');
  await expect(page.locator('.m-rule__def').first()).toContainText('Override');
  await page.locator('#cr-pick').fill('rafe');
  await page.locator('#cr-results li button').first().click();
  await expect(page.getByRole('dialog', { name: 'Discard your changes?' })).toBeVisible();
  await page.getByRole('button', { name: 'Keep editing' }).click();
  await page.getByRole('button', { name: 'Save changes' }).click();
  await expect(page.locator('.m-crTable__t').last().locator('tbody tr').first()).toContainText('12% to 14%');
});

test('API keys: Reveal asks for the password first', async ({ page }) => {
  await page.goto('/brand/settings');
  expect(await page.content()).not.toContain('K7mQ2xVb9TrN4wLp3f9a');
  await page.getByRole('tab', { name: 'API keys' }).click();
  await page.getByRole('button', { name: 'Reveal Haverly Skin, Reporting key' }).click();
  const dialog = page.getByRole('dialog', { name: 'Enter your password' });
  await expect(dialog).toBeVisible();
  await dialog.locator('input[type="password"]').fill('a-password');
  await dialog.getByRole('button', { name: 'Show key' }).click();
  await expect(page.locator('.m-keyRow__val').first()).toHaveText('aic_live_K7mQ2xVb9TrN4wLp3f9a');
});

test('Profile shows the signed-in email', async ({ page }) => {
  await page.goto('/creator/profile');
  await expect(page.locator('#pf-email')).toHaveValue('imani@mail.example');
});

for (const area of ['admin', 'brand', 'creator']) {
  test(`an unknown /${area} address stays in the ${area} shell`, async ({ page }) => {
    const res = await page.goto(`/${area}/no-such-page`);
    expect(res?.status()).toBe(404);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText("We couldn't find that page");
    await expect(page.getByRole('link', { name: area === 'creator' ? 'Go to Home' : 'Go to Overview' })).toBeVisible();
  });
}
