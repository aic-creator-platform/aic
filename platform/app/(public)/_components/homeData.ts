/* AIC Creator Platform: everything Home shows, read from lib/data once and worked out here, so the sections only
   place it: the brand's overview figures, the creator's live link and statements, the example sale. */
import {
  getBrand,
  getBrandOverview,
  getCreator,
  getCreatorEarningsSummary,
  getDailySeries,
  getHomeShowcase,
  listCreatorLinkGroups,
  listCreatorStatementDocs,
  listFeaturedCreators,
} from '@/lib/data';
import { linkParts, moneyText, sum } from '@/lib/format';
import { totals } from '@/lib/overview';
import { PLACEMENT_NAME } from '@/lib/placements';
import { STANDIN } from '@/lib/routes';
import { windowDayLabel } from '@/lib/tones';

export async function getHomeData() {
  const [series, show, brand, ov, me, groups, docs, earn, people] = await Promise.all([
    getDailySeries(STANDIN.brandId),
    getHomeShowcase(),
    getBrand(STANDIN.brandId),
    getBrandOverview(STANDIN.brandId),
    getCreator(STANDIN.creatorId),
    listCreatorLinkGroups(STANDIN.creatorId),
    listCreatorStatementDocs(STANDIN.creatorId),
    getCreatorEarningsSummary(STANDIN.creatorId),
    listFeaturedCreators(),
  ]);
  const live = groups.find((g) => !g.ended)!;
  const saleLink = live.links.find((l) => l.placement === show.sale.placement)!;
  const oct = docs.find((d) => d.status === 'locked')!;
  const nov = docs.find((d) => d.status === 'settling')!;
  const sales = totals(ov, 'sales');
  const windowDays = series.days.slice(series.finalDays);
  return {
    series,
    show,
    brand,
    ov,
    me,
    live,
    saleLink,
    oct,
    nov,
    earn,
    people,
    sales,
    clicks: totals(ov, 'clicks'),
    buys: totals(ov, 'purchases'),
    shown: linkParts(saleLink.url),
    place: PLACEMENT_NAME[show.sale.placement],
    saleCommission: Math.round(show.sale.amount * saleLink.rate) / 100,
    ofSale: saleLink.rate + '% of ' + moneyText(show.sale.amount),
    octRefund: oct.adjustments.reduce((a, x) => a + x.amount, 0),
    novLine: nov.lines.find((l) => l.placement === show.sale.placement)!,
    projected: sales.fin + sum(ov.projected.sales),
    /** the brand card's 14 settling days, as their bar buttons read them */
    windowLabels: windowDays.map((d, k) =>
      windowDayLabel(d, k, windowDays.length, moneyText(series.sales[series.finalDays + k])),
    ),
  };
}

export type HomeData = Awaited<ReturnType<typeof getHomeData>>;
