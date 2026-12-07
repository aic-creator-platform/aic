import type { Metadata } from 'next';
import { QuietTable } from '@/components/table/QuietTable';
import { PlacementBars } from '@/components/partials/PlacementBars';
import { getBrand, getBrandOverview, getBrandPeriod, listPlacementTotals } from '@/lib/data';
import { rangeLabel } from '@/lib/format';
import { pageBrand } from '../_components/pageBrand';

export async function generateMetadata(): Promise<Metadata> {
  const brand = await getBrand(await pageBrand());
  return {
    title: 'Placements, ' + brand.name + ': AIC Creator Platform',
    description: 'ManyChat, Facebook bio button and link-in-bio, compared.',
    robots: { index: false },
  };
}

export default async function Page() {
  const brandId = await pageBrand('/brand/placements');
  const [placementTotals, overview, period] = await Promise.all([
    listPlacementTotals(brandId),
    getBrandOverview(brandId),
    getBrandPeriod(),
  ]);
  return (
    <main className="o-appMain" id="main" tabIndex={-1}>
      <div className="t-app t-brandPlacements">
        <div className="o-appCol">
          <div className="o-pageHead">
            <h1 className="u-title">Placements</h1>
            <span className="o-pageHead__meta">{rangeLabel(period.days)}</span>
          </div>
          <p className="o-pageHead__intro">
            ManyChat, Facebook bio button and link-in-bio, compared across all your creators.
          </p>
          {/* ===== the three placements ranked by final sales, max-relative bars (the overview's placements tile) ===== */}
          <section className="m-tile m-placements o-placeRank" aria-labelledby="pl-rank">
            <div className="m-tile__head">
              <h2 className="m-tile__title" id="pl-rank">
                Sales by placement
              </h2>
              <small>Share</small>
            </div>
            <PlacementBars places={overview.placements} />
          </section>
          <div className="m-gapS" />
          <QuietTable
            data={placementTotals}
            label="Placements compared"
            cols="Placement:lead|Clicks:num|Detail page views:num|Add to carts:num|Purchases:num|Units sold:num|Final sales:money|Sales per click:money"
          />
          <p className="m-table__caption u-note">
            Attribution data uses a 14 day window, so sales figures keep updating for two weeks after each click.
          </p>
        </div>
      </div>
    </main>
  );
}
