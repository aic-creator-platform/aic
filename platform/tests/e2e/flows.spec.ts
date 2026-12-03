import { expect, test } from './fixtures';

test.describe('sign in', () => {
  const roles = [
    { email: 'lee@aic.example', home: '/admin' },
    { email: 'ana@haverly.example', home: '/brand' },
    { email: 'imani@mail.example', home: '/creator' },
  ];
  for (const { email, home } of roles) {
    test(`${email} lands on ${home}`, async ({ page }) => {
      await page.goto('/sign-in');
      await page.locator('#si-email').fill(email);
      await page.locator('#si-pw').fill('a-password');
      await page.getByRole('button', { name: 'Sign in', exact: true }).click();
      await expect(page).toHaveURL(new RegExp(`${home}$`));
    });
  }

  test('a bad email says so and keeps focus on the field', async ({ page }) => {
    await page.goto('/sign-in');
    await page.locator('#si-email').fill('nobody');
    await page.keyboard.press('Enter');
    await expect(page.locator('#si-err')).toHaveText(/don't match/);
    await expect(page.locator('#si-email')).toBeFocused();
  });

  test('Show and Hide the password', async ({ page }) => {
    await page.goto('/sign-in');
    await page.getByRole('button', { name: 'Show' }).click();
    await expect(page.locator('#si-pw')).toHaveAttribute('type', 'text');
    await page.getByRole('button', { name: 'Hide' }).click();
    await expect(page.locator('#si-pw')).toHaveAttribute('type', 'password');
  });
});

test.describe('onboarding', () => {
  test('creator stepper: account, profile, placements, links', async ({ page }) => {
    await page.goto('/onboarding/creator');
    const now = page.locator('.m-progress .is-now');
    await expect(now).toContainText('Account');
    await page.getByRole('button', { name: 'Continue' }).first().click();
    await expect(page.locator('#ca-email')).toHaveAttribute('aria-invalid', 'true');
    await expect(page.locator('#ca-email')).toBeFocused();
    await page.locator('#ca-email').fill('imani@mail.example');
    await page.locator('#ca-pw').fill('a-long-password');
    await page.getByRole('button', { name: 'Continue' }).first().click();
    await expect(page.getByRole('heading', { name: 'Your profile' })).toBeFocused();
    await expect(now).toContainText('Profile');
    await page.getByRole('button', { name: 'Continue' }).filter({ visible: true }).click();
    await expect(page.getByRole('heading', { name: 'Where will you share your links?' })).toBeFocused();
    for (const box of await page.locator('.m-placeTile input').all()) await box.uncheck();
    await page.getByRole('button', { name: 'Get my links' }).click();
    await expect(page.getByText('Choose at least one.')).toBeVisible();
    await page.locator('.m-placeTile').first().click();
    await page.getByRole('button', { name: 'Get my links' }).click();
    await expect(page.getByRole('heading', { name: 'Your links are ready' })).toBeFocused();
    await expect(now).toContainText('Links');
    await expect(page.locator('.m-progress .is-done')).toHaveCount(3);
  });

  test('brand stepper: account, connect, profile', async ({ page }) => {
    await page.goto('/onboarding/brand');
    const form = page.locator('form:visible').first();
    for (const input of await form.locator('input:not([readonly])').all()) {
      const type = await input.getAttribute('type');
      await input.fill(type === 'email' ? 'ana@haverly.example' : type === 'password' ? 'a-long-password' : 'Ana Ruiz');
    }
    await form.locator('button[type="submit"]').click();
    const connect = page.getByRole('button', { name: /Connect Amazon Ads/ });
    await expect(connect).toBeVisible();
    await connect.click();
    await expect(page.getByText('Waiting for Amazon to confirm')).toBeVisible();
    await expect(page.locator('section:visible h1, section:visible h2').first()).toBeFocused({ timeout: 5000 });
    await expect(connect).toBeHidden();
  });

  test('?step=2 opens the brand stepper on Connect', async ({ page }) => {
    await page.goto('/onboarding/brand?step=2');
    await expect(page.getByRole('button', { name: /Connect Amazon Ads/ })).toBeVisible();
  });
});

test.describe('chrome', () => {
  test('Retry now: the toast stays up its full time and never shows empty', async ({ page }) => {
    await page.goto('/admin');
    const toast = page.locator('.m-toast');
    type Change = { t: number; text: string; on: boolean };
    /* Every change to the toast is logged inside the page, so the timings don't depend on how busy the runner is. */
    await toast.evaluate((el) => {
      const log: Change[] = [];
      const note = () =>
        log.push({ t: performance.now(), text: el.textContent ?? '', on: el.classList.contains('is-on') });
      new MutationObserver(note).observe(el, { attributes: true, childList: true, characterData: true, subtree: true });
      (window as unknown as { toastLog: Change[] }).toastLog = log;
    });
    await page.getByRole('button', { name: 'Retry now' }).first().click();
    await expect(toast).toHaveText('Syncing');
    await page.waitForTimeout(6000);
    const log = await page.evaluate(() => (window as unknown as { toastLog: Change[] }).toastLog);
    expect(log.filter((c) => c.on && c.text === '')).toEqual([]);
    const shown = log.find((c) => c.on && c.text === 'Sync failed');
    expect(shown).toBeDefined();
    const gone = log.find((c) => c.t > shown!.t && !(c.on && c.text === 'Sync failed'));
    expect(gone).toBeDefined();
    /* the toast holds for 2.4s; 100ms of slack covers timer and frame jitter */
    expect(gone!.t - shown!.t).toBeGreaterThanOrEqual(2300);
    expect(log[log.length - 1]).toMatchObject({ on: false });
  });

  test.describe('at 390', () => {
    test.use({ viewport: { width: 390, height: 844 } });

    test('the creator tab bar navigates and marks the current tab', async ({ page }) => {
      await page.goto('/creator');
      const bar = page.locator('nav.o-appTabs');
      await expect(bar.locator('[aria-current="page"]')).toHaveText('Home');
      await bar.getByRole('link', { name: 'Links' }).click();
      await expect(page).toHaveURL(/\/creator\/links$/);
      await expect(bar.locator('[aria-current="page"]')).toHaveText('Links');
      await bar.getByRole('link', { name: 'Statements' }).click();
      await expect(page).toHaveURL(/\/creator\/statements$/);
    });

    test('the drawer opens, traps Esc and returns focus', async ({ page }) => {
      await page.goto('/brand/links');
      const opener = page.getByRole('button', { name: 'Open navigation' });
      await opener.click();
      await expect(page.locator('aside.o-appSide')).toHaveClass(/is-open/);
      await expect(page.getByRole('button', { name: 'Close navigation' })).toBeFocused();
      await page.keyboard.press('Escape');
      await expect(page.locator('aside.o-appSide')).not.toHaveClass(/is-open/);
      await expect(opener).toBeFocused();
    });

    test('the public menu opens and closes on Esc', async ({ page }) => {
      await page.goto('/');
      const btn = page.getByRole('button', { name: 'Open menu' });
      await btn.click();
      await expect(page.locator('#site-menu')).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(page.locator('#site-menu')).toBeHidden();
      await expect(btn).toBeFocused();
    });
  });

  test('search panel finds a creator', async ({ page }) => {
    await page.goto('/brand/placements');
    await page.locator('.o-appTop__search').click();
    await expect(page.locator('#panel-search input')).toBeFocused();
    await page.keyboard.type('imani');
    await expect(page.locator('#panel-search')).toContainText('Imani Brooks');
    await page.keyboard.press('Escape');
    await expect(page.locator('#panel-search')).toBeHidden();
    await expect(page.locator('.o-appTop__search')).toBeFocused();
  });

  test('tabs move with arrow keys', async ({ page }) => {
    await page.goto('/admin/brands/haverly-skin');
    const selected = page.locator('[role="tab"][aria-selected="true"]');
    const first = await selected.innerText();
    await selected.focus();
    await page.keyboard.press('ArrowRight');
    expect(await selected.innerText()).not.toBe(first);
    await expect(selected).toBeFocused();
  });
});
