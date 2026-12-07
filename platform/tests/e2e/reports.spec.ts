/* R16: PDF reports for any week or month, with the history of report emails. */
import { expect, test } from './fixtures';

test('brand reports show the report history and a Download PDF control', async ({ page }) => {
  test.fixme(true, 'Written for the stand-in data; rewrite against the e2e seed (build/backend/plan.md)');
  await page.goto('/brand/reports');
  const history = page.locator('section', { has: page.getByRole('heading', { name: 'Report history' }) });
  await expect(history).toBeVisible();
  await expect(history.locator('.a-status', { hasText: 'Sent' }).first()).toBeVisible();
  await expect(history.locator('.a-status', { hasText: 'Generating' }).first()).toBeVisible();
  await expect(history.locator('.a-status', { hasText: 'Failed' }).first()).toBeVisible();
  const download = history.locator('.m-reportHist__pick').getByRole('link', { name: 'Download PDF' });
  await expect(download).toHaveAttribute('href', /\/brand\/reports\/print\?period=2026-11/);
});

test('the brand print route shows the November report, white-labelled', async ({ page }) => {
  await page.goto('/brand/reports/print?period=2026-11');
  const report = page.locator('.r-report');
  await expect(report.getByRole('heading', { level: 1, name: 'Haverly Skin' })).toBeVisible();
  await expect(report).toContainText('November 2026');
  for (const label of ['Sales, final', 'Sales, settling', 'Clicks', 'Creator commission', 'Active creators']) {
    await expect(report.locator('dt', { hasText: label }).first()).toBeVisible();
  }
  await expect(report).toContainText('Prepared by AIC Creator Platform');
  await expect(page.getByRole('button', { name: 'Save as PDF' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Back to reports' })).toBeVisible();
});

test('a weekly report has its own period label', async ({ page }) => {
  await page.goto('/brand/reports/print?period=2026-W47');
  await expect(page.locator('.r-report')).toContainText('Nov 16 to Nov 22, 2026');
});

test('the admin print route shows the same totals as the brand print', async ({ page }) => {
  await page.goto('/brand/reports/print?period=2026-11');
  const brandKpis = await page.locator('.r-report__kpis').innerText();
  await page.goto('/admin/reports/print?brand=haverly-skin&period=2026-11');
  await expect(page.locator('.r-report h1')).toHaveText('Haverly Skin');
  expect(await page.locator('.r-report__kpis').innerText()).toBe(brandKpis);
});

test('admin reports list every brand in the history', async ({ page }) => {
  await page.goto('/admin/reports');
  const history = page.locator('section', { has: page.getByRole('heading', { name: 'Report history' }) });
  await expect(history.getByRole('columnheader', { name: 'Brand' })).toBeAttached();
  await expect(history.getByLabel('Brand')).toBeVisible();
});
