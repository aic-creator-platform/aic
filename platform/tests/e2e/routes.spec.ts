import { expect, test } from './fixtures';
import { ROUTES, watchConsole } from './helpers';

const VIEWPORTS = [
  { width: 1440, height: 900 },
  { width: 390, height: 844 },
];

for (const viewport of VIEWPORTS) {
  test.describe(`every route at ${viewport.width}`, () => {
    test.use({ viewport });
    for (const route of ROUTES) {
      test(`${route} renders cleanly`, async ({ page }) => {
        const seen = watchConsole(page);
        const res = await page.goto(route, { waitUntil: 'load' });
        expect(res?.status()).toBe(200);
        await expect(page.locator('main#main')).toBeVisible();
        await page.waitForTimeout(400);
        expect(seen).toEqual([]);
      });
    }
  });
}

test('an unknown route shows the 404 with no other console noise', async ({ page }) => {
  const seen = watchConsole(page);
  const res = await page.goto('/this-page-does-not-exist');
  expect(res?.status()).toBe(404);
  await page.waitForTimeout(400);
  expect(seen.filter((l) => !l.includes('status of 404'))).toEqual([]);
});

test('a statement page opens from the statements list', async ({ page }) => {
  const seen = watchConsole(page);
  await page.goto('/admin/statements');
  const href = await page.locator('a[href^="/admin/statements/"]').first().getAttribute('href');
  expect(href).toMatch(/^\/admin\/statements\/[0-9a-f-]{36}$/);
  const res = await page.goto(href!, { waitUntil: 'load' });
  expect(res?.status()).toBe(200);
  await expect(page.locator('main#main')).toBeVisible();
  expect(seen).toEqual([]);
});
