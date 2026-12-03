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
