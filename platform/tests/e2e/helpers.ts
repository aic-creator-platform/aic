import type { Page } from '@playwright/test';

export const ROUTES = [
  '/',
  '/request-access',
  '/apply',
  '/how-it-works',
  '/invite',
  '/terms',
  '/privacy',
  '/sign-in',
  '/forgot-password',
  '/reset-password',
  '/onboarding/brand',
  '/onboarding/creator',
  '/admin',
  '/admin/brands',
  '/admin/brands/haverly-skin',
  '/admin/creators',
  '/admin/creators/imani-brooks',
  '/admin/applications',
  '/admin/campaigns',
  '/admin/links',
  '/admin/commissions',
  '/admin/statements',
  '/admin/statements/imani-brooks-2026-10',
  '/admin/reports',
  '/admin/analytics',
  '/admin/users',
  '/admin/sync',
  '/admin/settings',
  '/brand',
  '/brand/campaigns',
  '/brand/creators',
  '/brand/placements',
  '/brand/links',
  '/brand/reports',
  '/brand/settings',
  '/creator',
  '/creator/links',
  '/creator/statements',
  '/creator/profile',
  '/creator/accounts',
  '/creator/media',
];

/** Console errors, warnings (React's hydration warnings among them) and uncaught errors seen by a page. */
export function watchConsole(page: Page): string[] {
  const seen: string[] = [];
  page.on('console', (m) => {
    if (m.type() === 'error' || m.type() === 'warning') seen.push(`${m.type()}: ${m.text()}`);
  });
  page.on('pageerror', (e) => seen.push(`pageerror: ${e.message}`));
  return seen;
}

/** "$28,346.25" (cents may sit in their own span), "about $48,220" or "−$12.00" as a number */
export function money(text: string): number {
  const m = text.replace(/\s+/g, '').match(/(−|-)?\$([\d,]+(?:\.\d+)?)/);
  if (!m) throw new Error(`no amount in "${text}"`);
  const v = parseFloat(m[2].replace(/,/g, ''));
  return m[1] ? -v : v;
}

/** every amount in a piece of text, in order */
export function amounts(text: string): number[] {
  return [...text.replace(/\s+/g, ' ').matchAll(/\$[\d,]+(?:\.\d+)?/g)].map((m) => money(m[0]));
}
