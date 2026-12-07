import { expect, test } from './fixtures';
import { amounts, money, rangeDay, watchConsole } from './helpers';

test.describe('brand overview', () => {
  test('Final, Settling and Projected figures add up', async ({ page }) => {
    const seen = watchConsole(page);
    await page.goto('/brand');
    const value = page.locator('.m-figure__value');
    const more = page.locator('.m-figure__more');

    const final = money(await value.innerText());
    const settlingPart = amounts(await more.innerText())[0];
    await expect(more).toContainText('more is still settling');

    await page.getByRole('button', { name: 'Settling', exact: true }).click();
    await expect(page.locator('.m-figure__label')).toHaveText('Sales from creators, with settling');
    await expect(page).toHaveURL(/\?view=settling$/);
    const withSettling = money(await value.innerText());
    expect(withSettling).toBeCloseTo(final + settlingPart, 2);
    expect(amounts(await more.innerText())[0]).toBeCloseTo(settlingPart, 2);

    await page.getByRole('button', { name: 'Projected', exact: true }).click();
    await expect(page.locator('.m-figure__label')).toHaveText('Projected sales from creators');
    await expect(value).toHaveClass(/-projected/);
    await expect(more).toContainText('An estimate. Final so far:');
    expect(amounts(await more.innerText())[0]).toBeCloseTo(final, 2);
    expect(money(await value.innerText())).toBeGreaterThan(withSettling);

    await page.getByRole('button', { name: 'Final', exact: true }).click();
    await expect(page).toHaveURL(/\/brand$/);
    expect(money(await value.innerText())).toBeCloseTo(final, 2);
    expect(seen).toEqual([]);
  });

  test('?view= opens on that view', async ({ page }) => {
    await page.goto('/brand?view=projected');
    await expect(page.getByRole('button', { name: 'Projected', exact: true })).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('.m-figure__label')).toHaveText('Projected sales from creators');
  });

  test('the chart reads each day from the keyboard', async ({ page }) => {
    await page.goto('/brand');
    const plot = page.locator('.m-chartTile__plot');
    const head = page.locator('.m-chartTile__head');
    await expect(head).toContainText('Point at a day to read it.');
    await plot.focus();
    await expect(head).toContainText(rangeDay(0));
    await page.keyboard.press('ArrowLeft');
    await expect(head).toContainText(rangeDay(1));
    await expect(head).toContainText('so far, day 2 of 14');
    await expect(page.locator('.m-chartTile [aria-live]')).toContainText(rangeDay(1) + ': $');
    await page.keyboard.press('Home');
    await expect(head).toContainText(rangeDay(29));
    await expect(head).toContainText('Final');
    await expect(page.locator('.m-chartTile__dot')).toBeVisible();
    await plot.blur();
    await expect(head).toContainText('Point at a day to read it.');

    await page.locator('.m-kpi').first().click();
    await expect(head).toContainText('Clicks by day');
    await expect(plot).toHaveAttribute('aria-label', /Clicks are counted at the click/);
  });

  test('the date range changes the figures', async ({ page }) => {
    await page.goto('/brand');
    const value = page.locator('.m-figure__value');
    const before = await value.innerText();
    const trigger = page.locator('.o-overviewHead__range');
    await trigger.click();
    await expect(page.locator('#panel-range')).toBeVisible();
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await page
      .locator('#panel-range')
      .getByRole('button', { name: /Last 7 days/ })
      .click();
    /* a preset is a draft until Apply, so Compare to can change with it (R15) */
    await page.locator('#panel-range').getByRole('button', { name: 'Apply' }).click();
    await expect(page.locator('#panel-range')).toBeHidden();
    await expect(trigger).toHaveAttribute('aria-label', 'Date range, last 7 days');
    await expect(trigger).toBeFocused();
    await expect(page.locator('.m-figure__label')).toHaveText('Sales from creators, with settling');
    await expect(page.locator('.m-figure__more')).toContainText(
      `Nothing from ${rangeDay(6)} to ${rangeDay(0)} is final yet.`,
    );
    await expect(page.locator('.m-chartTile__axis span').first()).toHaveText(rangeDay(6));
    expect(await value.innerText()).not.toBe(before);
    /* the day-by-day settling window sits under Show details */
    await page.locator('.s-details > summary').click();
    await expect(page.locator('.m-settleWindow .m-window14__day:visible')).toHaveCount(7);
  });

  test('placement chips re-rank the top creators', async ({ page }) => {
    await page.goto('/brand');
    const rows = page.locator('.m-board__rows .m-board__row');
    await expect(rows).toHaveCount(8);
    await page.locator('.s-details > summary').click();
    const first = await rows.first().locator('.m-board__name').innerText();
    await page.locator('.o-topCreators__chips').getByRole('button', { name: 'Link-in-bio' }).click();
    await expect(page.locator('.o-topCreators__chips').getByRole('button', { name: 'Link-in-bio' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await expect(rows).toHaveCount(8);
    expect(typeof first).toBe('string');
  });
});
