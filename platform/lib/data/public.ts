/* AIC Creator Platform: queries behind the public pages. Each returns fixed illustration data, never a real record. */
import { FEATURED } from './source';
import { CLICKS, SALES, SALES_P, FINAL_DAYS } from './standins';
import { dayNames } from '@/lib/format';
import type { DailySeries, FeaturedCreator, HomeShowcase } from '@/lib/types';

/** The Home proof strip: featured creators with their placement and brand. Returns stand-in data. */
export async function listFeaturedCreators(): Promise<FeaturedCreator[]> {
  return FEATURED;
}

/** Clicks and sales by day for a brand, Nov 3 to Dec 2, with the estimate for the settling days.
    The Home hero browser and How it works crop draw from Haverly Skin's. Returns stand-in data. */
export async function getDailySeries(_brandId: string): Promise<DailySeries> {
  return { days: dayNames(30), clicks: CLICKS, sales: SALES, salesProjected: SALES_P, finalDays: FINAL_DAYS };
}

/** The six weeks the Form column covers, oldest first (each "Week of" label). Returns stand-in data. */
export async function getFormWeeks(): Promise<string[]> {
  return ['Oct 26', 'Nov 2', 'Nov 9', 'Nov 16', 'Nov 23', 'Nov 30'];
}

/** The reporting period every signed-in screen shows: the 30 days ending yesterday, the latest 14 or so of them
    still settling (a day is final once 14 full days have passed). The same calendar as the brand figures. */
export async function getReportingPeriod(): Promise<{ days: string[]; finalDays: number }> {
  const { getBrandPeriod } = await import('./brand');
  return getBrandPeriod();
}

/** Home: the example sale (Imani's ManyChat link, Haverly Skin) and the totals across AIC. Returns stand-in data. */
export async function getHomeShowcase(): Promise<HomeShowcase> {
  return {
    sale: {
      product: 'Vitamin C serum',
      photo: 'products/product-amber-dropper.jpg',
      units: 2,
      placement: 'manychat',
      amount: 58,
      clickedOn: 'Nov 30',
      day: 3,
    },
    platform: { creators: 214, clicks: 182406, sales: 773571, statementsLocked: 196, syncedAgo: '4 min ago' },
  };
}
