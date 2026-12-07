/* The two Amazon routes (app/api/amazon): consent starts only from this site, the callback checks the state, maps
   Amazon's error codes to fixed statuses (only access_denied is "denied"), logs a code but never Amazon's
   description, and always clears the state cookie. The signed-in person and the cookie jar are stood in for. */
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { createState } from '@/lib/server/amazon/state';
import { hasDb, testDb } from '../support/db';
import { closeAppDb, makeBrand, makeUser } from './fixtures';

type Who = { userId: string; role: 'admin' | 'brand' | 'creator'; sessionId: string; brandIds: string[] } | null;
const ctx = vi.hoisted(() => ({ who: null as Who, jar: new Map<string, string>() }));

vi.mock('next/headers', () => ({
  cookies: async () => ({
    get: (name: string) => (ctx.jar.has(name) ? { name, value: ctx.jar.get(name)! } : undefined),
    set: () => {},
  }),
  headers: async () => new Headers(),
}));
vi.mock('@/lib/server/viewer', async (importOriginal) => {
  const real = await importOriginal<typeof import('@/lib/server/viewer')>();
  return {
    ...real,
    getViewer: async () =>
      ctx.who ? { ...ctx.who, name: 'Test', email: 'test@test.example', image: null, creatorId: null } : null,
    activeBrandId: async () => ctx.who?.brandIds[0] ?? null,
    clientIp: async () => null,
  };
});

const callback = await import('@/app/api/amazon/callback/route');
const connect = await import('@/app/api/amazon/connect/route');
const CALLBACK = 'http://127.0.0.1:3999/api/amazon/callback';

describe.skipIf(!hasDb)('amazon routes', () => {
  const { db, client: pg } = testDb();
  let brandId = '';
  let who: NonNullable<Who>;

  beforeAll(async () => {
    brandId = (await makeBrand(db)).id;
    who = {
      userId: await makeUser(db, 'brand', brandId),
      role: 'brand',
      sessionId: crypto.randomUUID(),
      brandIds: [brandId],
    };
  });
  beforeEach(() => {
    ctx.who = who;
    ctx.jar.clear();
  });
  afterAll(async () => {
    await pg.end();
    await closeAppDb();
  });

  async function withState() {
    const { state, cookieValue } = await createState({ sessionId: who.sessionId, brandId, returnTo: 'settings' });
    ctx.jar.set('aic-amazon-state', cookieValue);
    return state;
  }
  const back = (res: Response) => ({
    status: res.status,
    location: res.headers.get('location'),
    cleared: /^aic-amazon-state=; Path=\/; Max-Age=0; HttpOnly; SameSite=Lax/.test(res.headers.get('set-cookie') ?? ''),
  });

  it('maps only access_denied to denied', async () => {
    const state = await withState();
    const res = await callback.GET(new Request(`${CALLBACK}?error=access_denied&state=${state}`));
    expect(back(res)).toEqual({ status: 303, location: '/brand/settings?amazon=denied', cleared: true });
  });

  it('maps any other error code to failed, logging the code and never Amazon’s description', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      const state = await withState();
      const res = await callback.GET(
        new Request(`${CALLBACK}?error=server_error&error_description=secret%20detail%20Atza%7Cx&state=${state}`),
      );
      expect(back(res)).toEqual({ status: 303, location: '/brand/settings?amazon=failed', cleared: true });
      const logged = warn.mock.calls.map((c) => c.join(' ')).join('\n');
      expect(logged).toContain('server_error');
      expect(logged).not.toMatch(/secret|Atza/);
    } finally {
      warn.mockRestore();
    }
  });

  it('refuses a state that doesn’t match, and a missing cookie', async () => {
    await withState();
    expect(back(await callback.GET(new Request(`${CALLBACK}?code=mock-${'a'.repeat(24)}&state=forged`)))).toEqual({
      status: 303,
      location: '/brand/settings?amazon=error',
      cleared: true,
    });
    ctx.jar.clear();
    expect(back(await callback.GET(new Request(`${CALLBACK}?code=mock-${'a'.repeat(24)}&state=x`))).location).toBe(
      '/brand/settings?amazon=expired',
    );
  });

  it('connects with a good state and code', async () => {
    const state = await withState();
    const res = await callback.GET(new Request(`${CALLBACK}?code=mock-${'b'.repeat(24)}&state=${state}`));
    expect(back(res)).toEqual({ status: 303, location: '/brand/settings?amazon=connected', cleared: true });
    expect(res.headers.get('referrer-policy')).toBe('no-referrer');
  });

  it('sends the signed-out to sign in', async () => {
    ctx.who = null;
    expect(back(await callback.GET(new Request(`${CALLBACK}?code=x&state=y`))).location).toBe('/sign-in');
  });

  it('starts consent only from this site', async () => {
    const start = (site: string | null) =>
      connect.GET(
        new Request('http://127.0.0.1:3999/api/amazon/connect?return=settings', {
          headers: site ? { 'sec-fetch-site': site } : {},
        }),
      );
    expect((await start('cross-site')).status).toBe(403);
    expect((await start('same-site')).status).toBe(403);
    const res = await start('same-origin');
    expect(res.status).toBe(303);
    expect(res.headers.get('location')).toMatch(/^http:\/\/127\.0\.0\.1:3999\/api\/amazon\/callback\?code=mock-/);
    expect(res.headers.get('set-cookie')).toMatch(
      /^aic-amazon-state=[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+; Path=\/; Max-Age=600; HttpOnly; SameSite=Lax$/,
    );
  });
});
