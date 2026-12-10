/* AIC Creator Platform: the OAuth "state" for connecting Instagram or Facebook, so a callback is only accepted from
   the consent this browser and this session started (no login CSRF, no account added to someone else). The same
   design as the Amazon state (lib/server/amazon/state.ts), with its own cookie and key.

   - The state sent to Meta is a random nonce (32 bytes).
   - The nonce, the way in (Instagram or Facebook), where to return and an expiry (10 minutes) go in a short-lived
     cookie: httpOnly, SameSite=Lax (Meta's redirect back is a top-level GET, so Lax still sends it), Secure and
     __Host- on https.
   - The cookie carries an HMAC over its content and the session id, keyed from BETTER_AUTH_SECRET. A cookie edited
     (another way in), copied to another session, or planted from a sibling subdomain fails the check.
   - The callback compares the nonce with the state Meta returned in constant time, then clears the cookie, so a
     state works once. */
import 'server-only';
import { newToken, safeEqual } from '../crypto';
import { env } from '../env';
import type { LoginKind } from './client';

export type ReturnTo = 'accounts' | 'onboarding';
export const STATE_TTL_SEC = 600;

const enc = new TextEncoder();
let macKey: Promise<CryptoKey> | undefined;

function key(): Promise<CryptoKey> {
  macKey ??= crypto.subtle
    .digest('SHA-256', enc.encode('aic-meta-state:' + env().BETTER_AUTH_SECRET))
    .then((raw) => crypto.subtle.importKey('raw', raw, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']));
  return macKey;
}

const signed = (sessionId: string, body: string) => enc.encode('meta-state.v1|' + sessionId + '|' + body);

export function stateCookieName(): string {
  return env().APP_URL.startsWith('https://') ? '__Host-aic-meta-state' : 'aic-meta-state';
}

/** the Set-Cookie header for the state cookie (an empty value and maxAge 0 clears it) */
export function stateCookieHeader(value: string, maxAgeSec: number): string {
  const secure = env().APP_URL.startsWith('https://');
  return (
    `${stateCookieName()}=${value}; Path=/; Max-Age=${maxAgeSec}; HttpOnly; SameSite=Lax` + (secure ? '; Secure' : '')
  );
}

/** the cookie options for next/headers cookies().set, matching stateCookieHeader */
export function stateCookieOptions(maxAgeSec: number) {
  return {
    path: '/',
    maxAge: maxAgeSec,
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: env().APP_URL.startsWith('https://'),
  };
}

interface Payload {
  /** nonce */
  n: string;
  /** the way in */
  k: LoginKind;
  /** return to */
  r: ReturnTo;
  /** expiry, seconds since the epoch */
  e: number;
}

export async function createState(input: {
  sessionId: string;
  kind: LoginKind;
  returnTo: ReturnTo;
  now?: Date;
}): Promise<{ state: string; cookieValue: string }> {
  const now = input.now ?? new Date();
  const payload: Payload = {
    n: newToken(32),
    k: input.kind,
    r: input.returnTo,
    e: Math.floor(now.getTime() / 1000) + STATE_TTL_SEC,
  };
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const mac = new Uint8Array(await crypto.subtle.sign('HMAC', await key(), signed(input.sessionId, body)));
  return { state: payload.n, cookieValue: body + '.' + Buffer.from(mac).toString('base64url') };
}

export type StateCheck =
  | { ok: true; kind: LoginKind; returnTo: ReturnTo }
  | { ok: false; reason: 'missing' | 'invalid' | 'expired' | 'mismatch'; returnTo?: ReturnTo };

export async function verifyState(input: {
  cookieValue: string | null | undefined;
  state: string | null | undefined;
  sessionId: string;
  now?: Date;
}): Promise<StateCheck> {
  const raw = input.cookieValue ?? '';
  if (!raw) return { ok: false, reason: 'missing' };
  const parts = raw.split('.');
  if (parts.length !== 2 || raw.length > 1000 || !/^[A-Za-z0-9_-]+$/.test(parts[0] + parts[1])) {
    return { ok: false, reason: 'invalid' };
  }
  const [body, mac] = parts;
  // crypto.subtle.verify compares in constant time
  const good = await crypto.subtle.verify(
    'HMAC',
    await key(),
    new Uint8Array(Buffer.from(mac, 'base64url')),
    signed(input.sessionId, body),
  );
  if (!good) return { ok: false, reason: 'invalid' };
  let p: Payload;
  try {
    p = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as Payload;
  } catch {
    return { ok: false, reason: 'invalid' };
  }
  if (typeof p.n !== 'string' || (p.k !== 'instagram' && p.k !== 'facebook') || typeof p.e !== 'number') {
    return { ok: false, reason: 'invalid' };
  }
  const returnTo: ReturnTo = p.r === 'onboarding' ? 'onboarding' : 'accounts';
  const now = Math.floor((input.now ?? new Date()).getTime() / 1000);
  if (p.e < now) return { ok: false, reason: 'expired', returnTo };
  if (!input.state || !(await safeEqual(input.state, p.n))) return { ok: false, reason: 'mismatch', returnTo };
  return { ok: true, kind: p.k, returnTo };
}
