/* Test worlds for the report and API tests: each call makes its own brand, campaign, creators and links (random
   suffixes), so tests never share rows. Rows go through the app's own database handle, which the test setup points
   at the run's test database. */
import * as s from '@/db/schema';
import { db } from '@/lib/server/db';
import type { Viewer } from '@/lib/server/viewer';
import { uid } from '../support/db';

export type Placement = 'manychat' | 'link-in-bio' | 'facebook-bio-button';
export const PLACEMENTS: Placement[] = ['manychat', 'link-in-bio', 'facebook-bio-button'];
const CODE: Record<Placement, string> = { manychat: 'mc', 'link-in-bio': 'lib', 'facebook-bio-button': 'fb' };

export async function closeDb() {
  await db().$client.end();
}

export async function makeUser(role: 'admin' | 'brand' | 'creator', name = 'Person', email?: string): Promise<Viewer> {
  const id = uid() + uid();
  const [u] = await db()
    .insert(s.users)
    .values({ name, email: email ?? `${role}-${id}@test.example`, role, emailVerified: true })
    .returning({ id: s.users.id, email: s.users.email });
  return { userId: u.id, sessionId: 'test', role, name, email: u.email, image: null, brandIds: [], creatorId: null };
}

export interface World {
  brandId: string;
  slug: string;
  name: string;
  campaignId: string;
  creators: { id: string; name: string; links: Record<Placement, string> }[];
}

export async function makeWorld(opts: { names?: string[]; brandName?: string } = {}): Promise<World> {
  const id = uid() + uid();
  const name = opts.brandName ?? 'Brand ' + id;
  const [brand] = await db()
    .insert(s.brands)
    .values({ slug: 'b-' + id, name, initials: 'BR' })
    .returning({ id: s.brands.id });
  const [campaign] = await db()
    .insert(s.campaigns)
    .values({
      brandId: brand.id,
      slug: 'c-' + id,
      name: 'Campaign ' + id,
      productName: 'Product',
      startsOn: '2020-01-01',
      aaCampaignId: 'aa-' + id,
      status: 'active',
    })
    .returning({ id: s.campaigns.id });
  const creators: World['creators'] = [];
  for (const [i, cname] of (opts.names ?? ['Creator A ' + id, 'Creator B ' + id]).entries()) {
    const cid = uid() + uid();
    const [c] = await db()
      .insert(s.creators)
      .values({ slug: 'cr-' + cid, name: cname, email: `cr-${cid}@test.example`, status: 'active', handle: '@h' + i })
      .returning({ id: s.creators.id });
    await db()
      .insert(s.campaignCreators)
      .values({ campaignId: campaign.id, creatorId: c.id, status: 'active', aaAdgroupId: 'ag-' + cid });
    const links = {} as Record<Placement, string>;
    for (const p of PLACEMENTS) {
      const [l] = await db()
        .insert(s.trackingLinks)
        .values({
          brandId: brand.id,
          campaignId: campaign.id,
          creatorId: c.id,
          placement: p,
          url: 'https://www.amazon.com/dp/B000TEST?aa_creativeid=' + CODE[p],
          aaCampaignId: 'aa-' + id,
          aaAdgroupId: 'ag-' + cid,
          aaCreativeId: CODE[p],
        })
        .returning({ id: s.trackingLinks.id });
      links[p] = l.id;
    }
    creators.push({ id: c.id, name: cname, links });
  }
  return { brandId: brand.id, slug: 'b-' + id, name, campaignId: campaign.id, creators };
}

/** one link's figures on a day: sales in cents, 10 clicks unless told */
export async function sale(linkId: string, day: string, cents: number, clicks = 10) {
  await db()
    .insert(s.linkDailyMetrics)
    .values({ linkId, day, clicks, purchases: 1, unitsSold: 1, salesCents: cents, totalSalesCents: cents + 100 })
    .onConflictDoUpdate({
      target: [s.linkDailyMetrics.linkId, s.linkDailyMetrics.day],
      set: { salesCents: cents, totalSalesCents: cents + 100, clicks },
    });
}

export async function addRecipient(brandId: string, email: string) {
  await db().insert(s.reportRecipients).values({ brandId, email }).onConflictDoNothing();
}
