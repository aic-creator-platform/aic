/* The suite's `test` and `expect`. Every page.goto also waits until React has hydrated the page, so a click can
   never land before its handler exists. A full parallel run can click sooner than any person would. */
import { test as base, expect } from '@playwright/test';

export const test = base.extend({
  page: async ({ page }, run) => {
    const goto = page.goto.bind(page);
    page.goto = async (url, options) => {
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
