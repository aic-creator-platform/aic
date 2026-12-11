/* AIC Creator Platform: brands and campaigns. Admin-only writes, each in one transaction with its audit row.
   A new brand comes with an invite for its first brand user (they set a password, then connect Amazon Ads).
   A campaign gets its Amazon aa_campaignid here, unique for the brand, so every creator link made later carries it. */
import 'server-only';
import { and, eq, sql } from 'drizzle-orm';
import { brands, campaigns, users, accessRequests } from '@/db/schema';
import { slugify } from './applications';
import { audit } from './audit';
import { emitEvent } from './webhooks';
import { newToken } from './crypto';
import { db } from './db';
import { inviteEmail } from './email';
import { createInvite, INVITE_DAYS } from './invites';
import { queueEmail } from './notify';
import { findBrand } from './team';
import { ActionError, type Viewer } from './viewer';

const MARKETPLACES = [
  'amazon.com',
  'amazon.ca',
  'amazon.com.mx',
  'amazon.co.uk',
  'amazon.de',
  'amazon.fr',
  'amazon.it',
  'amazon.es',
  'amazon.nl',
];
const REGION: Record<string, 'na' | 'eu'> = {
  'amazon.com': 'na',
  'amazon.ca': 'na',
  'amazon.com.mx': 'na',
};

export function initialsOf(name: string): string {
  const parts = name.split(/\s+/).filter(Boolean);
  return (
    (parts[0]?.[0] ?? '') + (parts.length > 1 ? parts[parts.length - 1][0] : (parts[0]?.[1] ?? ''))
  ).toUpperCase();
}

export async function addBrand(
  actor: Viewer,
  v: { name: string; marketplace: string; userName?: string; userEmail: string; requestId?: string },
): Promise<{ url: string; name: string }> {
  const marketplace = v.marketplace.toLowerCase();
  if (!MARKETPLACES.includes(marketplace)) throw new ActionError('Choose a marketplace Amazon Attribution supports.');
  return db().transaction(async (tx) => {
    const taken = await tx.select({ id: users.id }).from(users).where(eq(users.email, v.userEmail)).limit(1);
    if (taken.length)
      throw new ActionError(
        'That email already has an account. Invite them from the brand’s Team instead.',
        'conflict',
      );
    let slug = slugify(v.name);
    const clash = (await tx.execute(
      sql`select slug from brands where slug = ${slug} or slug like ${slug + '-%'}`,
    )) as unknown as {
      slug: string;
    }[];
    if (clash.some((c) => c.slug === slug)) slug = slug + '-' + (clash.length + 1);
    const [b] = await tx
      .insert(brands)
      .values({ slug, name: v.name, initials: initialsOf(v.name), marketplace, region: REGION[marketplace] ?? 'eu' })
      .returning({ id: brands.id });
    const inv = await createInvite(tx, {
      kind: 'brand-user',
      email: v.userEmail,
      name: v.userName ?? null,
      brandId: b.id,
      createdBy: actor.userId,
    });
    await audit(tx, actor, {
      action: 'brand.create',
      entityType: 'brand',
      entityId: b.id,
      brandId: b.id,
      after: { name: v.name, marketplace, invited: v.userEmail },
    });
    await emitEvent(tx, 'brand.created', { brandId: b.id, slug, name: v.name, marketplace });
    await queueEmail(
      tx,
      inviteEmail(v.userEmail, { who: actor.name, what: v.name + ' on AIC', url: inv.url, days: INVITE_DAYS }),
    );
    // the access request this brand came from is done
    if (v.requestId)
      await tx
        .update(accessRequests)
        .set({ status: 'approved', handledBy: actor.userId, handledAt: new Date() })
        .where(eq(accessRequests.id, v.requestId));
    // the admin can send the same link themselves (the email only reaches addresses the mail service accepts)
    return { url: inv.url, name: v.userName || v.userEmail };
  });
}

/** an ASIN, or the ASIN inside an Amazon product link; anything else is refused */
export function parseProduct(input: string): string {
  const t = input.trim();
  if (/^[A-Z0-9]{10}$/i.test(t)) return t.toUpperCase();
  let u: URL;
  try {
    u = new URL(t);
  } catch {
    throw new ActionError('Paste the product page link or its 10-character ASIN.');
  }
  if (u.protocol !== 'https:' || !/(^|\.)amazon\.(com|ca|com\.mx|co\.uk|de|fr|it|es|nl)$/.test(u.hostname))
    throw new ActionError('Use a link to the product on Amazon.');
  const m = /\/(?:dp|gp\/product|gp\/aw\/d)\/([A-Z0-9]{10})(?:[/?]|$)/i.exec(u.pathname + '/');
  if (!m) throw new ActionError('That link doesn’t name a product. Paste the product page link or its ASIN.');
  return m[1].toUpperCase();
}

export async function createCampaign(
  actor: Viewer,
  v: { brand: string; name: string; product: string; startsOn: string; endsOn?: string },
): Promise<void> {
  const brand = await findBrand(v.brand);
  if (!brand) throw new ActionError('Choose the brand this campaign is for.');
  const asin = parseProduct(v.product);
  if (v.endsOn && v.endsOn < v.startsOn) throw new ActionError('The end date is before the start date.');
  await db().transaction(async (tx) => {
    const [b] = await tx
      .select({ marketplace: brands.marketplace })
      .from(brands)
      .where(eq(brands.id, brand.id))
      .limit(1);
    let slug = slugify(v.name);
    const clash = await tx
      .select({ slug: campaigns.slug })
      .from(campaigns)
      .where(
        and(eq(campaigns.brandId, brand.id), sql`${campaigns.slug} = ${slug} or ${campaigns.slug} like ${slug + '-%'}`),
      );
    if (clash.some((c) => c.slug === slug)) slug = slug + '-' + (clash.length + 1);
    // Amazon's aa_campaignid: letters and digits only, unique for the advertiser
    const aaCampaignId =
      'aic' +
      newToken(9)
        .replace(/[^A-Za-z0-9]/g, '')
        .slice(0, 10)
        .toLowerCase();
    const [c] = await tx
      .insert(campaigns)
      .values({
        brandId: brand.id,
        slug,
        name: v.name,
        productName: asin,
        productAsin: asin,
        productUrl: 'https://www.' + b.marketplace + '/dp/' + asin,
        startsOn: v.startsOn,
        endsOn: v.endsOn ?? null,
        status: 'active',
        // no rates of its own: the campaign follows the brand's commission rules until someone sets some
        aaCampaignId,
        createdBy: actor.userId,
      })
      .returning({ id: campaigns.id });
    await audit(tx, actor, {
      action: 'campaign.create',
      entityType: 'campaign',
      entityId: c.id,
      brandId: brand.id,
      after: { name: v.name, asin, startsOn: v.startsOn, endsOn: v.endsOn ?? null },
    });
  });
}

/** an access request handled without adding a brand: contacted, or declined */
export async function setAccessRequest(actor: Viewer, id: string, status: 'contacted' | 'declined'): Promise<void> {
  await db().transaction(async (tx) => {
    const done = await tx
      .update(accessRequests)
      .set({ status, handledBy: actor.userId, handledAt: new Date() })
      .where(eq(accessRequests.id, id))
      .returning({ id: accessRequests.id });
    if (!done.length) throw new ActionError('That request no longer exists.', 'not-found');
    await audit(tx, actor, { action: 'access_request.' + status, entityType: 'access_request', entityId: id });
  });
}
