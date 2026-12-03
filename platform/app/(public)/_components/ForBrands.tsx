/* AIC Creator Platform: for brands: two cards whose crops bleed off the edges (Ramp). */
import { PlacementBars } from '@/components/partials/PlacementBars';
import { Reveal } from '@/components/ui/Reveal';
import { BrandCardDemo } from './BrandCardDemo';
import type { HomeData } from './homeData';

export function ForBrands({ d }: { d: HomeData }) {
  return (
    <section className="o-homeBrands u-onLight" id="for-brands" aria-labelledby="brands-title">
      <div className="u-container">
        <Reveal as="h2" rows className="u-h2" id="brands-title">
          <span className="u-h2__row -light">
            <span className="u-h2__in">See which creators sell,</span>
          </span>{' '}
          <span className="u-h2__row -stress">
            <span className="u-h2__in">and through which link</span>
          </span>
        </Reveal>
        <Reveal as="p" className="u-lead o-homeBrands__intro">
          Connect your Amazon Ads account in a few clicks. Your dashboard shows campaign and creator performance, top
          creators and trends, with weekly and monthly email reports and CSV export. Each brand only ever sees its own
          data.
        </Reveal>
        <div className="o-homeBrands__grid">
          <Reveal as="div" className="m-brandCard">
            <h3 className="m-brandCard__title">Final sales, with the last 14 days in view</h3>
            <p className="m-brandCard__text">
              The big figure is what Amazon has finished reporting. Under it, a bar for each of the last 14 days shows
              how much is still settling, so recent days never read as a drop in sales.
            </p>
            <BrandCardDemo
              final={d.sales.fin}
              settling={d.sales.set}
              projected={d.projected}
              days={d.windowLabels}
              firstDay={d.series.days[d.series.finalDays]}
            />
          </Reveal>
          <Reveal as="div" className="m-brandCard">
            <h3 className="m-brandCard__title">Sales by placement</h3>
            <p className="m-brandCard__text">
              ManyChat, Facebook bio button and link-in-bio each get their own line, for every creator and campaign, so
              you can see which channel performs best.
            </p>
            <div className="m-brandCard__crop -places" aria-hidden="true">
              <div className="m-tile__head -end">
                <small>Share</small>
              </div>
              <PlacementBars places={d.ov.placements} picture foot />
            </div>
          </Reveal>
        </div>
        <p className="u-note o-homeBrands__fine">
          Amazon Attribution is only available to sellers enrolled in Brand Registry and to vendors, in supported
          marketplaces, so each brand must qualify.
        </p>
      </div>
    </section>
  );
}
