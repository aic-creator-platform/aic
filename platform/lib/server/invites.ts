/* AIC Creator Platform: one-person invites (an admin, a brand user, a creator, a creator to one campaign).
   The email carries a random token; only its SHA-256 hash is stored, and an invite works once, until it expires
   (7 days) or is withdrawn. Where each kind of invite lands:
   - admin:      /reset-password?invite=<token>   (set a password)
   - brand-user: /onboarding/brand?t=<token>      (account, then connect Amazon Ads)
   - creator:    /invite?t=<token> when it names a campaign, otherwise /onboarding/creator?t=<token> */
import 'server-only';
import { and, eq, gt, isNull } from 'drizzle-orm';
import type { Tx } from '@/db/client';
import { invites } from '@/db/schema';
import { hashToken, newToken } from './crypto';
import { db } from './db';
import { env } from './env';

export const INVITE_DAYS = 7;

export type InviteKind = (typeof invites.$inferSelect)['kind'];
export type Invite = typeof invites.$inferSelect;

export async function createInvite(
  tx: Tx,
  v: {
    kind: InviteKind;
    email: string;
    name?: string | null;
    brandId?: string | null;
    creatorId?: string | null;
    campaignId?: string | null;
    createdBy: string | null;
  },
): Promise<{ id: string; token: string; url: string }> {
  const token = newToken();
  // a newer invite replaces an open one for the same person and purpose (same brand, same campaign): an invite to
  // a second brand leaves the first brand's invite open
  await tx
    .update(invites)
    .set({ revokedAt: new Date() })
    .where(
      and(
        eq(invites.email, v.email),
        eq(invites.kind, v.kind),
        isNull(invites.acceptedAt),
        isNull(invites.revokedAt),
        v.campaignId ? eq(invites.campaignId, v.campaignId) : isNull(invites.campaignId),
        v.brandId ? eq(invites.brandId, v.brandId) : isNull(invites.brandId),
      ),
    );
  const [row] = await tx
    .insert(invites)
    .values({
      kind: v.kind,
      email: v.email,
      name: v.name ?? null,
      brandId: v.brandId ?? null,
      creatorId: v.creatorId ?? null,
      campaignId: v.campaignId ?? null,
      tokenHash: await hashToken(token),
      expiresAt: new Date(Date.now() + INVITE_DAYS * 86_400_000),
      createdBy: v.createdBy,
    })
    .returning({ id: invites.id });
  return { id: row.id, token, url: inviteUrl(v.kind, token, !!v.campaignId) };
}

export function inviteUrl(kind: InviteKind, token: string, campaign = false): string {
  const base = env().APP_URL;
  const t = encodeURIComponent(token);
  if (kind === 'admin') return `${base}/reset-password?invite=${t}`;
  if (kind === 'brand-user') return `${base}/onboarding/brand?t=${t}`;
  return campaign ? `${base}/invite?t=${t}` : `${base}/onboarding/creator?t=${t}`;
}

/** the open invite a token belongs to (not accepted, not withdrawn, not expired), or null */
export async function findInvite(
  token: string | null | undefined,
  kind?: InviteKind | InviteKind[],
): Promise<Invite | null> {
  if (!token || token.length < 20 || token.length > 200) return null;
  const [row] = await db()
    .select()
    .from(invites)
    .where(
      and(
        eq(invites.tokenHash, await hashToken(token)),
        isNull(invites.acceptedAt),
        isNull(invites.revokedAt),
        gt(invites.expiresAt, new Date()),
      ),
    )
    .limit(1);
  if (!row) return null;
  if (kind && !(Array.isArray(kind) ? kind : [kind]).includes(row.kind)) return null;
  return row;
}

/** mark an invite used, inside the transaction that acts on it; false when someone else used it first */
export async function spendInvite(tx: Tx, id: string): Promise<boolean> {
  const done = await tx
    .update(invites)
    .set({ acceptedAt: new Date() })
    .where(
      and(eq(invites.id, id), isNull(invites.acceptedAt), isNull(invites.revokedAt), gt(invites.expiresAt, new Date())),
    )
    .returning({ id: invites.id });
  return done.length === 1;
}
