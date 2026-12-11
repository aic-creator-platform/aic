/* AIC Creator Platform: inviting people. An admin can invite an admin, a brand user (to one brand) or a creator;
   the invite email links to the right first step (lib/server/invites.ts). An email that already has an account is
   refused (the admin is told). */
import 'server-only';
import { eq, or } from 'drizzle-orm';
import { brands, creators, invites, users } from '@/db/schema';
import { freeCreatorSlug } from './applications';
import { audit } from './audit';
import { db } from './db';
import { inviteEmail } from './email';
import { createInvite, INVITE_DAYS } from './invites';
import { queueEmail } from './notify';
import { ActionError, type Viewer } from './viewer';

export type InviteRole = 'admin' | 'brand' | 'creator';

/** a brand by its id, URL slug or exact name (the screens' selects send names) */
export async function findBrand(ref: string) {
  const isUuid = /^[0-9a-f-]{36}$/i.test(ref);
  const [b] = await db()
    .select({ id: brands.id, name: brands.name, slug: brands.slug })
    .from(brands)
    .where(isUuid ? eq(brands.id, ref) : or(eq(brands.slug, ref), eq(brands.name, ref)))
    .limit(1);
  return b ?? null;
}

export async function inviteUser(
  actor: Viewer,
  v: { name: string | undefined; email: string; role: InviteRole; brand?: string },
): Promise<{ url: string; name: string }> {
  const brand = v.role === 'brand' ? await findBrand(v.brand ?? '') : null;
  if (v.role === 'brand' && !brand) throw new ActionError('Choose the brand they work for.');
  return db().transaction(async (tx) => {
    const taken = await tx.select({ id: users.id }).from(users).where(eq(users.email, v.email)).limit(1);
    if (taken.length) throw new ActionError('That email already has an account.', 'conflict');
    let creatorId: string | null = null;
    if (v.role === 'creator') {
      const [existing] = await tx
        .select({ id: creators.id })
        .from(creators)
        .where(eq(creators.email, v.email))
        .limit(1);
      creatorId =
        existing?.id ??
        (
          await tx
            .insert(creators)
            .values({
              slug: await freeCreatorSlug(tx, v.name || v.email.split('@')[0]),
              name: v.name || v.email.split('@')[0],
              email: v.email,
              status: 'invited',
            })
            .returning({ id: creators.id })
        )[0].id;
    }
    const inv = await createInvite(tx, {
      kind: v.role === 'admin' ? 'admin' : v.role === 'brand' ? 'brand-user' : 'creator',
      email: v.email,
      name: v.name ?? null,
      brandId: brand?.id ?? null,
      creatorId,
      createdBy: actor.userId,
    });
    await audit(tx, actor, {
      action: 'user.invite',
      entityType: 'invite',
      entityId: inv.id,
      brandId: brand?.id ?? null,
      after: { email: v.email, role: v.role, brand: brand?.name ?? null },
    });
    const what =
      v.role === 'admin' ? 'the AIC team' : v.role === 'brand' ? brand!.name + ' on AIC' : 'AIC as a creator';
    await queueEmail(tx, inviteEmail(v.email, { who: actor.name, what, url: inv.url, days: INVITE_DAYS }));
    return { url: inv.url, name: v.name || v.email };
  });
}

/** A fresh link for someone invited who hasn't set up their account (Users and roles, "Copy invite link"): the
    same person, role and brand. The link sent before stops working. Admins only (the action checks). */
export async function reissueInvite(actor: Viewer, inviteId: string): Promise<{ url: string; name: string }> {
  return db().transaction(async (tx) => {
    const [old] = await tx.select().from(invites).where(eq(invites.id, inviteId)).limit(1);
    if (!old || old.acceptedAt || old.revokedAt)
      throw new ActionError('That invite was used or withdrawn.', 'not-found');
    const taken = await tx.select({ id: users.id }).from(users).where(eq(users.email, old.email)).limit(1);
    if (taken.length) throw new ActionError('They already have an account. They can sign in.', 'conflict');
    const inv = await createInvite(tx, {
      kind: old.kind,
      email: old.email,
      name: old.name,
      brandId: old.brandId,
      creatorId: old.creatorId,
      campaignId: old.campaignId,
      createdBy: actor.userId,
    });
    // a new link replaces the old one, whatever createInvite's own rules
    await tx.update(invites).set({ revokedAt: new Date() }).where(eq(invites.id, old.id));
    await audit(tx, actor, { action: 'invite.link', entityType: 'invite', entityId: inv.id, brandId: old.brandId });
    return { url: inv.url, name: old.name || old.email };
  });
}
