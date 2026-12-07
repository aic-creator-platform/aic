/* AIC Creator Platform: brand API keys. A key is "aic_live_" plus 32 random characters; only its SHA-256 hash and a
   short prefix (to tell keys apart in a list) are stored, so it's shown once, when it's created (Varun, 7 Dec), and
   a lost key is replaced, not recovered. Admins manage any brand's keys; brand users their own brand's. */
import 'server-only';
import { and, eq, isNull } from 'drizzle-orm';
import { apiKeys } from '@/db/schema';
import { audit } from './audit';
import { hashToken, newToken } from './crypto';
import { db } from './db';
import { findBrand } from './team';
import { ActionError, assertBrand, type Viewer } from './viewer';

export const KEY_PREFIX = 'aic_live_';

export async function createApiKey(
  actor: Viewer,
  brandRef: string,
  name: string,
): Promise<{ key: string; prefix: string; name: string; brand: string }> {
  const brand = await findBrand(brandRef);
  if (!brand) throw new ActionError('Choose the brand this key is for.');
  assertBrand(actor, brand.id);
  const key = KEY_PREFIX + newToken(24);
  const prefix = key.slice(0, KEY_PREFIX.length + 4);
  await db().transaction(async (tx) => {
    const open = await tx
      .select({ id: apiKeys.id })
      .from(apiKeys)
      .where(and(eq(apiKeys.brandId, brand.id), isNull(apiKeys.revokedAt)));
    if (open.length >= 10) throw new ActionError('A brand can have up to 10 keys. Revoke one you no longer use first.');
    const [row] = await tx
      .insert(apiKeys)
      .values({ brandId: brand.id, name, prefix, keyHash: await hashToken(key), createdBy: actor.userId })
      .returning({ id: apiKeys.id });
    await audit(tx, actor, {
      action: 'api_key.create',
      entityType: 'api_key',
      entityId: row.id,
      brandId: brand.id,
      after: { name, prefix },
    });
  });
  return { key, prefix, name, brand: brand.name };
}

export async function revokeApiKey(actor: Viewer, id: string): Promise<void> {
  await db().transaction(async (tx) => {
    const [k] = await tx.select().from(apiKeys).where(eq(apiKeys.id, id)).limit(1);
    if (!k) throw new ActionError('That key no longer exists.', 'not-found');
    assertBrand(actor, k.brandId);
    if (k.revokedAt) return;
    await tx.update(apiKeys).set({ revokedAt: new Date() }).where(eq(apiKeys.id, id));
    await audit(tx, actor, {
      action: 'api_key.revoke',
      entityType: 'api_key',
      entityId: id,
      brandId: k.brandId,
      before: { name: k.name, prefix: k.prefix },
    });
  });
}

/** the brand a presented key belongs to (for the brand API), or null; records when it was last used */
export async function brandForKey(raw: string): Promise<{ brandId: string; keyId: string } | null> {
  if (!raw.startsWith(KEY_PREFIX) || raw.length > 100) return null;
  const [k] = await db()
    .select({ id: apiKeys.id, brandId: apiKeys.brandId })
    .from(apiKeys)
    .where(and(eq(apiKeys.keyHash, await hashToken(raw)), isNull(apiKeys.revokedAt)))
    .limit(1);
  if (!k) return null;
  await db().update(apiKeys).set({ lastUsedAt: new Date() }).where(eq(apiKeys.id, k.id));
  return { brandId: k.brandId, keyId: k.id };
}
