/* AIC Creator Platform: a brand's Amazon tokens. The refresh token and the short-lived access token are stored
   encrypted in amazon_connections (AES-GCM, lib/server/crypto.ts), each bound to its brand by the encryption
   context ("amazon:refresh:<brandId>", "amazon:access:<brandId>"): a value copied onto another brand's row won't
   decrypt there.

   getSession() hands out a working access token: the cached one while it has more than five minutes left,
   otherwise a fresh one from Login with Amazon. When Amazon refuses the refresh token (invalid_grant: the brand
   removed AIC's access), the connection is marked 'expired', its tokens are deleted, and admins and the brand's team
   are alerted. Token values are never logged or put in an error. */
import 'server-only';
import { and, eq } from 'drizzle-orm';
import { amazonConnections, brands } from '@/db/schema';
import { audit } from '../audit';
import { decryptSecret, encryptSecret, needsReseal } from '../crypto';
import { db } from '../db';
import { alertAmazonProblem } from './alerts';
import {
  AmazonAuthError,
  AmazonError,
  AmazonNotConnectedError,
  AmazonRevokedError,
  type AmazonClient,
  type Region,
  type TokenSet,
} from './client';
import { amazonClient } from './provider';

export const refreshContext = (brandId: string) => 'amazon:refresh:' + brandId;
export const accessContext = (brandId: string) => 'amazon:access:' + brandId;

/** refresh the access token when it has less than this left */
const MARGIN_MS = 5 * 60_000;

export interface AmazonSession {
  brandId: string;
  brandName: string;
  region: Region;
  profileId: string | null;
  /** the advertiser inside the profile that runs the brand (null until known: advertisers.ts) */
  advertiserId: string | null;
  timezone: string | null;
  accessToken: string;
  client: AmazonClient;
  /** true when the access token was just issued (a 401 then isn't a stale token) */
  fresh: boolean;
}

export interface SessionOptions {
  client?: AmazonClient;
  now?: Date;
  forceRefresh?: boolean;
}

/** the columns to save for a token set: sealed values and the access token's expiry */
export async function sealTokens(
  brandId: string,
  t: TokenSet,
  now: Date,
): Promise<{ accessTokenEnc: string; accessTokenExpiresAt: Date; refreshTokenEnc?: string }> {
  return {
    accessTokenEnc: await encryptSecret(t.accessToken, accessContext(brandId)),
    accessTokenExpiresAt: new Date(now.getTime() + t.expiresIn * 1000),
    ...(t.refreshToken ? { refreshTokenEnc: await encryptSecret(t.refreshToken, refreshContext(brandId)) } : {}),
  };
}

const unreadable = () =>
  new AmazonError('config', "The saved Amazon token can't be read with this server's ENCRYPTION_KEY.");

export async function getSession(brandId: string, opts: SessionOptions = {}): Promise<AmazonSession> {
  const client = opts.client ?? amazonClient();
  const now = opts.now ?? new Date();
  const [row] = await db()
    .select({
      status: amazonConnections.status,
      profileId: amazonConnections.profileId,
      advertiserId: amazonConnections.advertiserId,
      timezone: amazonConnections.timezone,
      refreshTokenEnc: amazonConnections.refreshTokenEnc,
      accessTokenEnc: amazonConnections.accessTokenEnc,
      accessTokenExpiresAt: amazonConnections.accessTokenExpiresAt,
      lastGoodSyncAt: amazonConnections.lastGoodSyncAt,
      region: brands.region,
      brandName: brands.name,
    })
    .from(amazonConnections)
    .innerJoin(brands, eq(brands.id, amazonConnections.brandId))
    .where(eq(amazonConnections.brandId, brandId))
    .limit(1);
  if (!row || (row.status !== 'connected' && row.status !== 'failed') || !row.refreshTokenEnc) {
    throw new AmazonNotConnectedError();
  }
  const base = {
    brandId,
    brandName: row.brandName,
    region: row.region,
    profileId: row.profileId,
    advertiserId: row.advertiserId,
    timezone: row.timezone,
    client,
  };

  if (
    !opts.forceRefresh &&
    row.accessTokenEnc &&
    row.accessTokenExpiresAt &&
    row.accessTokenExpiresAt.getTime() - now.getTime() > MARGIN_MS
  ) {
    try {
      return { ...base, accessToken: await decryptSecret(row.accessTokenEnc, accessContext(brandId)), fresh: false };
    } catch {
      // an unreadable cached token is simply replaced below
    }
  }

  let refreshToken: string;
  try {
    refreshToken = await decryptSecret(row.refreshTokenEnc, refreshContext(brandId));
  } catch {
    throw unreadable();
  }

  let tokens: TokenSet;
  try {
    tokens = await client.refreshAccessToken(row.region, refreshToken);
  } catch (err) {
    if (err instanceof AmazonRevokedError) {
      await markExpired(brandId, row.refreshTokenEnc, now, err.message);
    }
    throw err;
  }

  const sealed = await sealTokens(brandId, tokens, now);
  // a key rotation: re-seal the refresh token under the current key while we have it open
  if (!sealed.refreshTokenEnc && (await needsReseal(row.refreshTokenEnc))) {
    sealed.refreshTokenEnc = await encryptSecret(refreshToken, refreshContext(brandId));
  }
  // only if the row still holds the refresh token we used (a reconnect in the meantime wins)
  await db()
    .update(amazonConnections)
    .set({ ...sealed, updatedAt: now })
    .where(and(eq(amazonConnections.brandId, brandId), eq(amazonConnections.refreshTokenEnc, row.refreshTokenEnc)));
  return { ...base, accessToken: tokens.accessToken, fresh: true };
}

/** run `fn` with a session; when Amazon answers 401 to a cached access token, get a fresh one and try once more */
export async function withSession<T>(
  brandId: string,
  fn: (s: AmazonSession) => Promise<T>,
  opts: SessionOptions = {},
): Promise<T> {
  const s = await getSession(brandId, opts);
  try {
    return await fn(s);
  } catch (err) {
    if (err instanceof AmazonAuthError && err.status === 401 && !s.fresh) {
      return fn(await getSession(brandId, { ...opts, forceRefresh: true }));
    }
    throw err;
  }
}

/** Amazon refused the refresh token: forget both tokens, mark the connection expired, audit and alert (once) */
export async function markExpired(brandId: string, seenRefreshEnc: string, now: Date, message: string): Promise<void> {
  await db().transaction(async (tx) => {
    const [before] = await tx
      .select({ status: amazonConnections.status, name: brands.name, lastGoodSyncAt: amazonConnections.lastGoodSyncAt })
      .from(amazonConnections)
      .innerJoin(brands, eq(brands.id, amazonConnections.brandId))
      .where(eq(amazonConnections.brandId, brandId))
      .for('update', { of: amazonConnections });
    const changed = await tx
      .update(amazonConnections)
      .set({
        status: 'expired',
        refreshTokenEnc: null,
        accessTokenEnc: null,
        accessTokenExpiresAt: null,
        lastError: message,
        updatedAt: now,
      })
      .where(and(eq(amazonConnections.brandId, brandId), eq(amazonConnections.refreshTokenEnc, seenRefreshEnc)))
      .returning({ brandId: amazonConnections.brandId });
    if (!changed.length || !before) return;
    await audit(tx, null, {
      action: 'amazon.expired',
      entityType: 'amazon_connection',
      entityId: brandId,
      brandId,
      before: { status: before.status },
      after: { status: 'expired' },
    });
    await alertAmazonProblem(tx, {
      brandId,
      brandName: before.name,
      kind: 'expired',
      message,
      lastGoodSyncAt: before.lastGoodSyncAt,
      now,
    });
  });
}
