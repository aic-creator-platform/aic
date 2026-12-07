/* Where sign-in sends people (lib/auth.ts landingFor): only paths on this site, inside an area the role may open. */
import { describe, expect, it } from 'vitest';
import { landingFor } from '@/lib/auth';

describe('landingFor', () => {
  it('keeps a path in the role’s own area', () => {
    expect(landingFor('admin', '/admin/brands?view=all#top')).toBe('/admin/brands?view=all#top');
    expect(landingFor('creator', '/creator/links')).toBe('/creator/links');
  });
  it('lets admins open the brand screens', () => {
    expect(landingFor('admin', '/brand/campaigns')).toBe('/brand/campaigns');
  });
  it('sends a role away from another role’s area', () => {
    expect(landingFor('creator', '/admin')).toBe('/creator');
    expect(landingFor('brand', '/creator')).toBe('/brand');
  });
  it.each([
    'https://evil.example/',
    '//evil.example',
    '/\\evil.example',
    '/\t/evil.example',
    '/\n/evil.example',
    '/\r\n//evil.example',
    '\\\\evil.example',
    'javascript:alert(1)',
    '/%2F%2Fevil.example',
  ])('never leaves the site: %j', (next) => {
    const to = landingFor('creator', next);
    expect(to.startsWith('/')).toBe(true);
    expect(to.startsWith('//')).toBe(false);
    expect(new URL(to, 'https://app.aicattribution.com').origin).toBe('https://app.aicattribution.com');
  });
  it('doesn’t land on sign-in or sign-out', () => {
    expect(landingFor('admin', '/sign-out')).toBe('/admin');
    expect(landingFor('admin', '/sign-in?next=/admin')).toBe('/admin');
  });
  it('falls back to home with nothing to go to', () => {
    expect(landingFor('brand', null)).toBe('/brand');
    expect(landingFor('brand', '')).toBe('/brand');
  });
});
