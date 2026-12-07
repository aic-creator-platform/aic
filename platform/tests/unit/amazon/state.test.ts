/* The Amazon consent state (lib/server/amazon/state.ts): a callback is accepted only with the nonce from this
   browser's cookie, a cookie nobody edited, from the same session, within 10 minutes. */
import { describe, expect, it } from 'vitest';
import { createState, stateCookieHeader, stateCookieName, verifyState } from '@/lib/server/amazon/state';

const SESSION = '0b6c2f1e-5d55-4d8e-9a43-9a0a3c4f2a10';
const OTHER_SESSION = '7f3d2a11-2b4c-4a5e-8f9a-0c1d2e3f4a5b';
const BRAND = '11111111-2222-4333-8444-555555555555';

async function made(now = new Date('2026-12-07T10:00:00Z')) {
  return createState({ sessionId: SESSION, brandId: BRAND, returnTo: 'onboarding', now });
}

describe('consent state', () => {
  it('verifies for the same session, with the brand and the return place', async () => {
    const { state, cookieValue } = await made();
    expect(state).toMatch(/^[A-Za-z0-9_-]{43}$/);
    const r = await verifyState({ cookieValue, state, sessionId: SESSION, now: new Date('2026-12-07T10:05:00Z') });
    expect(r).toEqual({ ok: true, brandId: BRAND, returnTo: 'onboarding' });
  });

  it('is random each time', async () => {
    const a = await made();
    const b = await made();
    expect(a.state).not.toBe(b.state);
    expect(a.cookieValue).not.toBe(b.cookieValue);
  });

  it('refuses another session (a cookie carried to another account)', async () => {
    const { state, cookieValue } = await made();
    const r = await verifyState({
      cookieValue,
      state,
      sessionId: OTHER_SESSION,
      now: new Date('2026-12-07T10:01:00Z'),
    });
    expect(r).toEqual({ ok: false, reason: 'invalid' });
  });

  it('refuses a cookie edited to another brand', async () => {
    const { state, cookieValue } = await made();
    const [body, mac] = cookieValue.split('.');
    const payload = JSON.parse(Buffer.from(body, 'base64url').toString());
    payload.b = '99999999-2222-4333-8444-555555555555';
    const forged = Buffer.from(JSON.stringify(payload)).toString('base64url') + '.' + mac;
    const r = await verifyState({
      cookieValue: forged,
      state,
      sessionId: SESSION,
      now: new Date('2026-12-07T10:01:00Z'),
    });
    expect(r.ok).toBe(false);
  });

  it('refuses a tampered MAC and malformed cookies', async () => {
    const { state, cookieValue } = await made();
    const [body, mac] = cookieValue.split('.');
    const bytes = Buffer.from(mac, 'base64url');
    bytes[0] ^= 1;
    const now = new Date('2026-12-07T10:01:00Z');
    for (const bad of [
      body + '.' + bytes.toString('base64url'),
      body,
      body + '.' + mac + '.x',
      'not a cookie',
      body + '.',
      'x'.repeat(2000) + '.' + mac,
    ]) {
      expect((await verifyState({ cookieValue: bad, state, sessionId: SESSION, now })).ok).toBe(false);
    }
  });

  it('refuses an expired state (after 10 minutes)', async () => {
    const { state, cookieValue } = await made();
    const r = await verifyState({ cookieValue, state, sessionId: SESSION, now: new Date('2026-12-07T10:10:01Z') });
    expect(r).toEqual({ ok: false, reason: 'expired', returnTo: 'onboarding' });
  });

  it('refuses a state Amazon didn’t send back, or another one', async () => {
    const { cookieValue } = await made();
    const other = await made();
    const now = new Date('2026-12-07T10:01:00Z');
    expect(await verifyState({ cookieValue, state: other.state, sessionId: SESSION, now })).toMatchObject({
      ok: false,
      reason: 'mismatch',
    });
    expect(await verifyState({ cookieValue, state: null, sessionId: SESSION, now })).toMatchObject({
      ok: false,
      reason: 'mismatch',
    });
  });

  it('says when there is no cookie at all', async () => {
    expect(await verifyState({ cookieValue: undefined, state: 'x', sessionId: SESSION })).toEqual({
      ok: false,
      reason: 'missing',
    });
  });

  it('sets an httpOnly, SameSite=Lax, short-lived cookie (Secure and __Host- on https)', () => {
    // the tests run on http://127.0.0.1
    expect(stateCookieName()).toBe('aic-amazon-state');
    const h = stateCookieHeader('abc.def', 600);
    expect(h).toBe('aic-amazon-state=abc.def; Path=/; Max-Age=600; HttpOnly; SameSite=Lax');
  });
});
