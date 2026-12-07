/* AIC Creator Platform: which advertiser inside an Amazon Ads profile runs the brand. A seller's profile holds one
   advertiser; a vendor's can hold several. The advertiser is saved with the profile (amazon_connections
   .advertiser_id) and passed to Amazon whenever it matters: the template tag (advertiserIds) and the report.

   - The ids come from Amazon's non-macro template tag answer, asked without an advertiser filter (it lists every
     advertiser in the profile). That needs a publisher: the admin's choice for a placement, else the mock's
     default, else the first non-macro publisher Amazon lists.
   - Names, only needed to let a person choose between several, come from GET /attribution/advertisers. Amazon says
     that endpoint will be retired, so a failure there only means the choice shows ids instead of names.
   - resolveAdvertiser() fills in a connection saved before the advertiser was stored, when its profile has exactly
     one advertiser; with several it answers null and a person has to choose. */
import 'server-only';
import { and, eq, inArray, isNull, ne } from 'drizzle-orm';
import { amazonConnections } from '@/db/schema';
import { audit } from '../audit';
import { db } from '../db';
import { getSetting } from '../settings';
import { AmazonError, AmazonRequestError, AmazonResponseError, type AmazonClient, type ProfileCall } from './client';
import { violatedUnique } from './pg';
import type { AmazonSession } from './tokens';

/** one AIC brand per Amazon advertiser (amazon_connections_advertiser_uq), or two brands would sync each other's
    figures */
export const ADVERTISER_TAKEN = 'That Amazon advertiser is already connected to another brand on AIC.';

/** is this advertiser in this profile connected to a brand other than `brandId`? */
export async function advertiserTaken(brandId: string, profileId: string, advertiserId: string): Promise<boolean> {
  const [other] = await db()
    .select({ brandId: amazonConnections.brandId })
    .from(amazonConnections)
    .where(
      and(
        eq(amazonConnections.profileId, profileId),
        eq(amazonConnections.advertiserId, advertiserId),
        inArray(amazonConnections.status, ['connected', 'failed']),
        ne(amazonConnections.brandId, brandId),
      ),
    )
    .limit(1);
  return !!other;
}

export interface AdvertiserChoice {
  id: string;
  name: string;
}

/** a publisher to ask the template tag with, for finding the profile's advertisers */
export async function discoveryPublisher(client: AmazonClient, call: ProfileCall): Promise<string> {
  const chosen = Object.values((await getSetting('amazon')).publishers).find(Boolean);
  if (chosen) return chosen;
  const fallback = client.defaultPublisherId('manychat');
  if (fallback) return fallback;
  const list = await client.listPublishers(call);
  const pick = list.find((p) => !p.macroEnabled) ?? list[0];
  if (!pick) throw new AmazonResponseError('the publishers');
  return pick.id;
}

/** every advertiser in the profile; names looked up only when there is a choice to make */
export async function discoverAdvertisers(client: AmazonClient, call: ProfileCall): Promise<AdvertiserChoice[]> {
  const publisherId = await discoveryPublisher(client, call);
  const tags = await client.getTemplateTags(call, [publisherId]);
  const ids = [...new Set(tags.map((t) => t.advertiserId))].sort();
  if (ids.length < 2) return ids.map((id) => ({ id, name: id }));
  let names: { advertiserId: string; name: string }[] = [];
  try {
    names = await client.listAdvertiserNames(call);
  } catch (err) {
    if (!(err instanceof AmazonError)) throw err;
  }
  return ids.map((id) => ({ id, name: names.find((n) => n.advertiserId === id)?.name ?? id }));
}

/** the advertiser for a session's connection: the saved one, or the only one in the profile (then saved), or null
    when the profile has several and nobody has chosen */
export async function resolveAdvertiser(s: AmazonSession, now = new Date()): Promise<string | null> {
  if (s.advertiserId) return s.advertiserId;
  if (!s.profileId) return null;
  const found = await discoverAdvertisers(s.client, {
    region: s.region,
    accessToken: s.accessToken,
    brandId: s.brandId,
    profileId: s.profileId,
  });
  if (!found.length) {
    throw new AmazonRequestError('the advertisers', null, 'Amazon lists no Attribution advertiser for this profile');
  }
  if (found.length > 1) return null;
  const advertiserId = found[0].id;
  if (await advertiserTaken(s.brandId, s.profileId, advertiserId))
    throw new AmazonError('needs-choice', ADVERTISER_TAKEN);
  try {
    await db().transaction(async (tx) => {
      const saved = await tx
        .update(amazonConnections)
        .set({ advertiserId, updatedAt: now })
        .where(
          and(
            eq(amazonConnections.brandId, s.brandId),
            eq(amazonConnections.profileId, s.profileId!),
            isNull(amazonConnections.advertiserId),
          ),
        )
        .returning({ brandId: amazonConnections.brandId });
      if (saved.length) {
        await audit(tx, null, {
          action: 'amazon.advertiser',
          entityType: 'amazon_connection',
          entityId: s.brandId,
          brandId: s.brandId,
          before: { advertiserId: null },
          after: { advertiserId, profileId: s.profileId },
        });
      }
    });
  } catch (err) {
    if (violatedUnique(err) === 'amazon_connections_advertiser_uq')
      throw new AmazonError('needs-choice', ADVERTISER_TAKEN);
    throw err;
  }
  s.advertiserId = advertiserId;
  return advertiserId;
}
