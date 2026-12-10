/* AIC Creator Platform: Meta's data deletion and deauthorize callbacks.

   When someone removes AIC from their Instagram or Facebook settings, or asks Meta to delete what AIC holds, Meta
   POSTs a signed_request to our callback (registered in the Meta app: /api/meta/data-deletion and
   /api/meta/deauthorize). The request is "<signature>.<payload>", both base64url; the signature is HMAC-SHA256 of the
   payload with the app secret (Facebook's, or the Instagram product's for Instagram logins). Anything unsigned,
   wrongly signed, not HMAC-SHA256, undated or more than a day old is refused, and a request signed with Facebook's
   secret only touches Facebook logins (Instagram's, Instagram logins).

   - data-deletion: every login with that Meta user id, and every account, post and figure read through it, is
     deleted. Meta gets back a status URL and a confirmation code; the status page shows only the date and whether
     it's done, never whose data it was.
   - deauthorize: the logins stop (tokens deleted, accounts stop updating), like a disconnect. Past figures stay
     until a deletion request.
   Each request is recorded in meta_deletions (with a hash of Meta's user id, not the id) and audited with no actor
   (it came from Meta). */
import 'server-only';
import { and, eq, inArray } from 'drizzle-orm';
import { metaDeletions, metaLogins, socialAccounts } from '@/db/schema';
import { audit } from '../audit';
import { newToken, safeEqual } from '../crypto';
import { db } from '../db';
import { env } from '../env';

const MAX_AGE_SEC = 86_400;

export interface SignedRequest {
  user_id: string;
  algorithm: string;
  issued_at: number;
  /** whose secret signed it: the logins it may touch */
  kind: 'instagram' | 'facebook';
}

export interface SigningSecret {
  secret: string;
  kind: 'instagram' | 'facebook';
}

const fromB64url = (s: string) => Buffer.from(s.replace(/-/g, '+').replace(/_/g, '/'), 'base64');

async function sha256(text: string): Promise<string> {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return Buffer.from(d).toString('hex');
}

async function hmac(secret: string, data: string): Promise<Buffer> {
  const enc = new TextEncoder();
  const k = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, [
    'sign',
  ]);
  return Buffer.from(await crypto.subtle.sign('HMAC', k, enc.encode(data)));
}

/** the payload of a signed_request made with one of `secrets`, or null */
export async function parseSignedRequest(
  raw: string | null | undefined,
  secrets: SigningSecret[],
  now: Date = new Date(),
): Promise<SignedRequest | null> {
  if (!raw || raw.length > 4096 || !secrets.length) return null;
  const parts = raw.split('.');
  if (parts.length !== 2 || !/^[A-Za-z0-9_=-]+$/.test(parts[0]) || !/^[A-Za-z0-9_=-]+$/.test(parts[1])) return null;
  const [sig, body] = parts;
  const given = fromB64url(sig).toString('base64');
  let kind: SigningSecret['kind'] | null = null;
  for (const s of secrets) {
    // compared as base64 text in constant time
    if (await safeEqual((await hmac(s.secret, body)).toString('base64'), given)) kind = s.kind;
  }
  if (!kind) return null;
  let p: Partial<SignedRequest>;
  try {
    p = JSON.parse(fromB64url(body).toString('utf8'));
  } catch {
    return null;
  }
  if (typeof p.algorithm !== 'string' || p.algorithm.toUpperCase() !== 'HMAC-SHA256') return null;
  if (typeof p.user_id !== 'string' && typeof p.user_id !== 'number') return null;
  // undated or stale requests are refused, so a captured one can't be replayed later
  if (typeof p.issued_at !== 'number' || Math.abs(now.getTime() / 1000 - p.issued_at) > MAX_AGE_SEC) return null;
  return { user_id: String(p.user_id), algorithm: p.algorithm, issued_at: p.issued_at, kind };
}

export function statusUrl(code: string): string {
  return env().APP_URL + '/data-deletion?code=' + encodeURIComponent(code);
}

/** Act on a verified request; returns the confirmation code Meta shows the person. */
export async function handleMetaRequest(
  userId: string,
  kind: 'instagram' | 'facebook',
  source: 'data-deletion' | 'deauthorize',
  now: Date = new Date(),
): Promise<string> {
  const code = newToken(12)
    .replace(/[^A-Za-z0-9]/g, '')
    .slice(0, 16)
    .toUpperCase();
  await db().transaction(async (tx) => {
    const logins = await tx
      .select({ id: metaLogins.id, creatorId: metaLogins.creatorId })
      .from(metaLogins)
      .where(and(eq(metaLogins.metaUserId, userId), eq(metaLogins.kind, kind)))
      .for('update');
    const ids = logins.map((l) => l.id);
    if (ids.length && source === 'data-deletion') {
      // accounts, posts and their daily figures go with the login (on delete cascade)
      await tx.delete(metaLogins).where(inArray(metaLogins.id, ids));
    } else if (ids.length) {
      await tx
        .update(metaLogins)
        .set({ status: 'revoked', tokenEnc: null, tokenExpiresAt: null, updatedAt: now })
        .where(inArray(metaLogins.id, ids));
      await tx
        .update(socialAccounts)
        .set({ active: false, pageTokenEnc: null, updatedAt: now })
        .where(inArray(socialAccounts.loginId, ids));
    }
    await tx.insert(metaDeletions).values({
      confirmationCode: code,
      metaUserId: await sha256(kind + ':' + userId),
      source,
      logins: ids.length,
      requestedAt: now,
      doneAt: now,
    });
    for (const l of logins) {
      await audit(tx, null, {
        action: source === 'data-deletion' ? 'meta.data_deleted' : 'meta.deauthorized',
        entityType: 'meta_login',
        entityId: l.id,
        after: { creatorId: l.creatorId, confirmation: code },
      });
    }
  });
  return code;
}

/** for the public status page: when it was asked and whether it's done; nothing about whose data it was */
export async function deletionStatus(code: string): Promise<{ requestedAt: Date; doneAt: Date | null } | null> {
  if (!/^[A-Z0-9]{6,32}$/.test(code)) return null;
  const [r] = await db()
    .select({ requestedAt: metaDeletions.requestedAt, doneAt: metaDeletions.doneAt })
    .from(metaDeletions)
    .where(eq(metaDeletions.confirmationCode, code))
    .limit(1);
  return r ?? null;
}
