/* AIC Creator Platform: queries behind the creator screens. Each returns stand-in data (stage 12); stage 13 swaps
   the bodies for database and Amazon Ads calls and keeps the signatures. */
import { COMMISSION, COMMISSION_P, FINAL_DAYS } from './standins';
import type {
  CampaignInvite,
  CreatorEarningsSummary,
  CreatorLinkGroup,
  CreatorPlacementEarning,
  CreatorSummary,
  EarningsSeries,
  StatementDoc,
} from '@/lib/types';

/** A creator's commission by day, Nov 3 to Dec 2, with the estimate for the settling days. Returns stand-in data. */
export async function getCreatorEarnings(_creatorId: string): Promise<EarningsSeries> {
  return { commission: COMMISSION, commissionProjected: COMMISSION_P, finalDays: FINAL_DAYS };
}

/** The creator's name, handle, emails and social accounts. Returns stand-in data. */
export async function getCreator(creatorId: string): Promise<CreatorSummary> {
  return {
    id: creatorId,
    name: 'Imani Brooks',
    firstName: 'Imani',
    handle: 'imanimakes',
    initials: 'IB',
    email: 'imani.brooks@mail.example',
    payoutEmail: 'imanibrooks.pay@mail.example',
    photo: 'creators/creator-gimbal-grey-square.jpg',
    status: 'active',
    accounts: [
      { platform: 'Instagram', handle: '@imanimakes', followers: '48.2K' },
      { platform: 'TikTok', handle: '@imanimakes', followers: '21.7K' },
      { platform: 'Facebook', handle: '@imanimakes', followers: '12.6K' },
    ],
  };
}

/** Earned so far, last 30 days: commission (final and settling) plus this month's retainer. Returns stand-in data. */
export async function getCreatorEarningsSummary(_creatorId: string): Promise<CreatorEarningsSummary> {
  return { total: 1284.5, commission: 784.5, retainer: 500, retainerMonth: 'November', settling: 212.3 };
}

/** Commission by placement, last 30 days, in the creator's live campaign. Returns stand-in data. */
export async function listCreatorPlacementEarnings(_creatorId: string): Promise<CreatorPlacementEarning[]> {
  return [
    { placement: 'manychat', clicks: 1104, rate: 12, commission: 402.1, settling: 118.4 },
    { placement: 'link-in-bio', clicks: 812, rate: 10, commission: 251.3, settling: 61.2 },
    { placement: 'facebook-bio-button', clicks: 494, rate: 8, commission: 131.1, settling: 32.7 },
  ];
}

/** The creator's tracking links, one group per campaign, live campaigns first. Returns stand-in data. */
export async function listCreatorLinkGroups(_creatorId: string): Promise<CreatorLinkGroup[]> {
  const wg = 'https://www.amazon.com/dp/B0D7K2QW4L?maas=maas_adg_api_588124019_static_9_';
  const ss = 'https://www.amazon.com/dp/B0CZ6LM4PE?maas=maas_adg_api_586230571_static_7_';
  const tail = '&ref_=aa_maas&tag=maas';
  return [
    {
      campaignId: 'winter-glow',
      campaign: 'Winter glow',
      brand: 'Haverly Skin',
      endsOn: 'Dec 31',
      ended: false,
      links: [
        { placement: 'manychat', clicks: 1104, rate: 12, url: wg + '129' + tail },
        { placement: 'link-in-bio', clicks: 812, rate: 10, url: wg + '131' + tail },
        { placement: 'facebook-bio-button', clicks: 494, rate: 8, url: wg + '133' + tail },
      ],
    },
    {
      campaignId: 'summer-shine',
      campaign: 'Summer shine',
      brand: 'Juniper Row Hair',
      endsOn: 'Sep 27',
      ended: true,
      links: [
        { placement: 'manychat', clicks: 0, rate: 12, url: ss + '175' + tail },
        { placement: 'link-in-bio', clicks: 0, rate: 10, url: ss + '177' + tail },
        { placement: 'facebook-bio-button', clicks: 0, rate: 8, url: ss + '179' + tail },
      ],
    },
  ];
}

/** One campaign invite, with the creator's rates and the links accepting it gives them. Returns stand-in data. */
export async function getCampaignInvite(campaignId: string): Promise<CampaignInvite> {
  const base = 'https://www.amazon.com/dp/B0DM2HX7QA?maas=maas_adg_api_589902655_static_9_';
  const tail = '&ref_=aa_maas&tag=maas';
  return {
    brand: 'Northfield Naturals',
    campaign: 'Spring reset',
    campaignId,
    product: 'products/product-capsule-bottle.jpg',
    productAlt: 'Bottle of Northfield Naturals magnesium capsules',
    forName: 'Imani Brooks',
    forHandle: 'imanimakes',
    rates: { manychat: 10, 'link-in-bio': 8, 'facebook-bio-button': 6 },
    links: {
      manychat: base + '142' + tail,
      'link-in-bio': base + '144' + tail,
      'facebook-bio-button': base + '146' + tail,
    },
  };
}

/** Campaign invites waiting for the creator. Returns stand-in data. */
export async function listCreatorInvites(_creatorId: string): Promise<CampaignInvite[]> {
  return [await getCampaignInvite('spring-reset')];
}

/** The creator's monthly statements, newest first. Returns stand-in data. */
export async function listCreatorStatementDocs(creatorId: string): Promise<StatementDoc[]> {
  const who = { creatorId, creatorName: 'Imani Brooks', handle: 'imanimakes' };
  return [
    {
      id: creatorId + '-2026-11',
      month: '2026-11',
      ...who,
      brand: 'Haverly Skin',
      campaign: 'Winter glow',
      status: 'settling',
      lockAfter: 'Dec 14',
      lines: [
        { placement: 'manychat', rate: 12, base: 3000.83, amount: 360.1 },
        { placement: 'link-in-bio', rate: 10, base: 2235, amount: 223.5 },
        { placement: 'facebook-bio-button', rate: 8, base: 1540, amount: 123.2 },
      ],
      retainer: 500,
      adjustments: [],
      total: 1206.8,
    },
    {
      id: creatorId + '-2026-10',
      month: '2026-10',
      ...who,
      brand: 'Haverly Skin',
      campaign: 'Winter glow',
      status: 'locked',
      approvedOn: 'Nov 16',
      lockedOn: 'Nov 18',
      lines: [
        { placement: 'manychat', rate: 12, base: 2938.33, amount: 352.6 },
        { placement: 'link-in-bio', rate: 10, base: 2389, amount: 238.9 },
        { placement: 'facebook-bio-button', rate: 8, base: 1466.25, amount: 117.3 },
      ],
      retainer: 500,
      adjustments: [{ label: 'Refund adjustment, Haverly Skin orders', amount: -22.4 }],
      total: 1186.4,
    },
    {
      id: creatorId + '-2026-09',
      month: '2026-09',
      ...who,
      brand: 'Juniper Row Hair',
      campaign: 'Summer shine',
      status: 'locked',
      approvedOn: 'Oct 16',
      lockedOn: 'Oct 20',
      lines: [
        { placement: 'manychat', rate: 12, base: 1842.5, amount: 221.1 },
        { placement: 'link-in-bio', rate: 10, base: 1406, amount: 140.6 },
        { placement: 'facebook-bio-button', rate: 8, base: 802.5, amount: 64.2 },
      ],
      adjustments: [],
      total: 425.9,
    },
    {
      id: creatorId + '-2026-08',
      month: '2026-08',
      ...who,
      brand: 'Juniper Row Hair',
      campaign: 'Summer shine',
      status: 'locked',
      approvedOn: 'Sep 15',
      lockedOn: 'Sep 17',
      lines: [
        { placement: 'manychat', rate: 12, base: 1215, amount: 145.8 },
        { placement: 'link-in-bio', rate: 10, base: 968, amount: 96.8 },
        { placement: 'facebook-bio-button', rate: 8, base: 547.5, amount: 43.8 },
      ],
      adjustments: [],
      total: 286.4,
    },
  ];
}

/** One statement by its id ("imani-brooks-2026-10"). Returns stand-in data. */
export async function getStatementDoc(statementId: string): Promise<StatementDoc> {
  const creatorId = statementId.replace(/-\d{4}-\d{2}$/, '');
  const doc = (await listCreatorStatementDocs(creatorId)).find((d) => d.id === statementId);
  if (!doc) throw new Error('no statement ' + statementId);
  return doc;
}

/** What the admin sees at the top of a creator: clicks and final sales over 30 days, earned this month. Returns stand-in data. */
export async function getCreatorStats(
  _creatorId: string,
): Promise<{ clicks: number; finalSales: number; earnedMonth: string; earned: number }> {
  return { clicks: 2410, finalSales: 5495.16, earnedMonth: 'November', earned: 1206.8 };
}
