/* Rows for the Amazon tests: a brand with its team and Amazon connection, campaigns, creators, enrolments and links.
   Every name carries a random suffix, so tests never collide. */
import { eq } from 'drizzle-orm';
import type { Db } from '@/db/client';
import * as s from '@/db/schema';
import { accessContext, refreshContext } from '@/lib/server/amazon/tokens';
import { encryptSecret } from '@/lib/server/crypto';
import { uid } from '../support/db';

type Placement = (typeof s.PLACEMENTS)[number];

export async function makeUser(db: Db, role: 'admin' | 'brand' | 'creator', brandId?: string) {
  const id = uid();
  const [u] = await db
    .insert(s.users)
    .values({ name: role + ' ' + id, email: `${role}-${id}@test.example`, role })
    .returning({ id: s.users.id });
  if (brandId) await db.insert(s.brandMembers).values({ brandId, userId: u.id, role: 'owner' });
  return u.id;
}

export async function makeBrand(
  db: Db,
  opts: { region?: 'na' | 'eu' | 'fe'; accountType?: 'seller' | 'vendor'; name?: string } = {},
) {
  const id = uid();
  const [b] = await db
    .insert(s.brands)
    .values({
      slug: 'brand-' + id,
      name: opts.name ?? 'Brand ' + id,
      initials: 'BR',
      region: opts.region ?? 'na',
      accountType: opts.accountType ?? 'seller',
    })
    .returning({ id: s.brands.id, slug: s.brands.slug, name: s.brands.name });
  return b;
}

export async function connectBrand(
  db: Db,
  brandId: string,
  opts: {
    refreshToken?: string;
    accessToken?: string | null;
    expiresAt?: Date | null;
    profileId?: string | null;
    /** null (the default): saved before advertisers were stored, filled in on first use */
    advertiserId?: string | null;
    status?: 'connected' | 'expired' | 'failed' | 'disconnected';
    timezone?: string;
  } = {},
) {
  const values = {
    status: opts.status ?? ('connected' as const),
    // a profile id of its own per brand: one Amazon advertiser can be connected to one brand only
    profileId:
      opts.profileId === undefined ? '3' + String(Math.floor(Math.random() * 1e12)).padStart(12, '0') : opts.profileId,
    advertiserId: opts.advertiserId ?? null,
    profileName: 'Test profile',
    countryCode: 'US',
    currencyCode: 'USD',
    timezone: opts.timezone ?? 'UTC',
    refreshTokenEnc: await encryptSecret(opts.refreshToken ?? 'mock-rt-' + uid() + uid(), refreshContext(brandId)),
    accessTokenEnc:
      opts.accessToken === null
        ? null
        : await encryptSecret(opts.accessToken ?? 'mock-at-' + uid(), accessContext(brandId)),
    accessTokenExpiresAt: opts.expiresAt === undefined ? new Date(Date.now() + 3600_000) : opts.expiresAt,
    connectedAt: new Date(),
  };
  await db
    .insert(s.amazonConnections)
    .values({ brandId, ...values })
    .onConflictDoUpdate({ target: s.amazonConnections.brandId, set: values });
}

export async function makeCampaign(
  db: Db,
  brandId: string,
  opts: { productUrl?: string | null; aaCampaignId?: string; status?: 'draft' | 'active' | 'archived' } = {},
) {
  const id = uid();
  const [c] = await db
    .insert(s.campaigns)
    .values({
      brandId,
      slug: 'camp-' + id,
      name: 'Campaign ' + id,
      productName: 'Serum',
      productUrl:
        opts.productUrl === undefined
          ? 'https://www.amazon.com/dp/B0TEST' + id.toUpperCase() + '?tag=old-20'
          : opts.productUrl,
      startsOn: '2026-01-01',
      status: opts.status ?? 'active',
      aaCampaignId: opts.aaCampaignId ?? '588' + Math.floor(Math.random() * 1e6),
    })
    .returning({ id: s.campaigns.id, aaCampaignId: s.campaigns.aaCampaignId });
  return c;
}

export async function makeCreator(db: Db, placements: Placement[]) {
  const id = uid();
  const [c] = await db
    .insert(s.creators)
    .values({ slug: 'creator-' + id, name: 'Creator ' + id, email: `creator-${id}@test.example`, status: 'active' })
    .returning({ id: s.creators.id });
  if (placements.length)
    await db.insert(s.creatorPlacements).values(placements.map((p) => ({ creatorId: c.id, placement: p })));
  return c.id;
}

export async function enrol(
  db: Db,
  campaignId: string,
  creatorId: string,
  aaAdgroupId: string,
  status: 'invited' | 'active' | 'declined' | 'removed' = 'active',
) {
  await db.insert(s.campaignCreators).values({ campaignId, creatorId, aaAdgroupId, status });
}

export async function makeLink(
  db: Db,
  l: {
    brandId: string;
    campaignId: string;
    creatorId: string;
    placement: Placement;
    aaCampaignId: string;
    aaAdgroupId: string;
    aaCreativeId: string;
    createdAt?: Date;
    source?: 'api' | 'imported';
  },
) {
  const [row] = await db
    .insert(s.trackingLinks)
    .values({
      ...l,
      url: `https://www.amazon.com/dp/B01?maas=x&aa_campaignid=${l.aaCampaignId}&aa_adgroupid=${l.aaAdgroupId}&aa_creativeid=${l.aaCreativeId}`,
      publisherId: '9101',
      source: l.source ?? 'api',
      createdAt: l.createdAt ?? new Date(),
    })
    .returning({ id: s.trackingLinks.id });
  return row.id;
}

export async function connection(db: Db, brandId: string) {
  const [c] = await db.select().from(s.amazonConnections).where(eq(s.amazonConnections.brandId, brandId));
  return c;
}

export const daysAgo = (n: number, from = new Date()) => new Date(from.getTime() - n * 86_400_000);

/** the app's own pool (lib/server/db.ts), closed after a test file */
export async function closeAppDb() {
  const holder = globalThis as unknown as { __aicDb?: { $client?: { end: () => Promise<void> } } };
  await holder.__aicDb?.$client?.end();
  delete (globalThis as { __aicDb?: unknown }).__aicDb;
}
