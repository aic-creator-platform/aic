/* AIC Creator Platform: for brands: two cards whose crops bleed off the edges (Ramp). */
import { PlacementBars } from '@/components/partials/PlacementBars';
import { Icon } from '@/components/ui/Icon';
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
        <Reveal as="p" className="o-homeBrands__intro">
          <a className="a-link o-homeMore" href="/how-it-works#for-brands">
            What brands get
            <Icon name="i-arrow" className="a-svg" />
          </a>
        </Reveal>
        <div className="o-homeBrands__grid">
          <Reveal as="div" className="m-brandCard">
            <h3 className="m-brandCard__title">Final sales, with the last 14 days in view</h3>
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
            <div className="m-brandCard__crop -places" aria-hidden="true">
              <div className="m-tile__head -end">
                <small>Share</small>
              </div>
              <PlacementBars places={d.ov.placements} picture foot />
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
