/* AIC Creator Platform: the brand overview crop (request access, brand onboarding): final sales, what is
   settling, sales by placement. The figures come from the stand-in brand's overview (getBrandOverview). */
import { DaysAged } from '@/components/partials/DaysAged';
import { PlacementBars } from '@/components/partials/PlacementBars';
import { Money } from '@/components/ui/Money';
import { getBrandOverview } from '@/lib/data';
import { totals } from '@/lib/overview';
import { STANDIN } from '@/lib/routes';

export async function BrandCrop({ capclass = 'u-caps', cap = 'Overview' }: { capclass?: string; cap?: string }) {
  const d = await getBrandOverview(STANDIN.brandId);
  return (
    <div className="m-cropWin u-onLight" aria-hidden="true">
      <p className={'m-heroWin__cap ' + capclass}>{cap}</p>
      <p className="m-cropWin__label">Final sales from creators</p>
      <p className="m-cropWin__fig a-amount">
        <Money v={totals(d, 'sales').fin} />
      </p>
      <p className="m-cropWin__more">
        <span className="a-amount -settling">
          <Money v={totals(d, 'sales').set} />
        </span>
        {' more is still settling from clicks in the last 14 days.'}
      </p>
      <div className="m-window14">
        <div className="m-window14__bar">
          <DaysAged />
        </div>
        <p className="m-window14__ends">
          <span>{d.days[d.finalDays]}</span>
          <span>Today</span>
        </p>
      </div>
      <div className="m-cropWin__places">
        <div className="m-tile__head">
          <p className="m-tile__title">Sales by placement</p>
          <small>Share</small>
        </div>
        <PlacementBars places={d.placements} picture />
      </div>
    </div>
  );
}
