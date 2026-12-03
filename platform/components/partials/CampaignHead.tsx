/* AIC Creator Platform: the head of a campaign's detail view on /brand/campaigns: back link, name, creators and end
   date, the product, and the sales figure with its Final / Settling / Projected toggle.
   Figures come from listCampaignDetails (lib/data/brand.ts). */
import { Img } from '@/components/media/Img';
import { Icon } from '@/components/ui/Icon';
import { ROUTES } from '@/lib/routes';
import type { CampaignDetail } from '@/lib/types';
import { SalesFigure } from './SalesFigure';

export function CampaignHead({ c }: { c: CampaignDetail }) {
  return (
    <>
      <a className="o-pageHead__back" href={ROUTES.brandCampaigns}>
        <Icon name="i-back" />
        Campaigns
      </a>
      <div className="o-pageHead">
        <h2 className="u-title">{c.name}</h2>
        <span className="o-pageHead__meta">{c.creators + ' creators, ends ' + c.endsOn}</span>
      </div>
      <div className="m-campProduct">
        <Img src={c.product.src} alt={c.product.alt} className="m-campProduct__photo" sizes="64px" />
        <p className="m-campProduct__line">
          {c.product.line}
          {c.finalSoFar && (
            <span className="m-campProduct__note">
              {'Started ' + c.startedOn + ', so only ' + c.finalSoFar.join(' and ') + ' are final so far.'}
            </span>
          )}
        </p>
      </div>
      <SalesFigure
        label={c.name + ' sales'}
        final={c.sales.final}
        settling={c.sales.settling}
        projected={c.sales.projected}
      />
    </>
  );
}
