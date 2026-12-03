/* AIC Creator Platform: the creator earnings tile (checkpoint 2c decision 1, after Mercury's balance tile): the
   figure, then the chart with a crosshair and readout, and the 14-day bar under the chart's settling region, so
   the 14 days are drawn once. Used by /creator, /creator/links and /creator/statements. Daily figures come from
   getCreatorEarnings (lib/data/creator.ts). */
import { Money } from '@/components/ui/Money';
import { getCreatorEarnings, getCreatorEarningsSummary } from '@/lib/data';
import { STANDIN } from '@/lib/routes';
import { EarnChart } from './EarnChart';

export async function EarnTile() {
  const [earnings, sum] = await Promise.all([
    getCreatorEarnings(STANDIN.creatorId),
    getCreatorEarningsSummary(STANDIN.creatorId),
  ]);
  return (
    <EarnChart
      earnings={earnings}
      figure={
        <>
          <h2 className="m-earn__label" id="earn-label">
            Earned so far, last 30 days
          </h2>
          <p className="m-earn__value a-amount">
            <Money v={sum.total} />
          </p>
          <dl className="m-earn__split">
            <div>
              <dt>Commission</dt>
              <dd className="a-amount">
                <Money v={sum.commission} />
              </dd>
            </div>
            <div>
              <dt>{'Retainer, ' + sum.retainerMonth}</dt>
              <dd className="a-amount">
                <Money v={sum.retainer} />
              </dd>
            </div>
          </dl>
          <p className="m-earn__more">
            <span className="a-amount -settling">
              <Money v={sum.settling} />
            </span>
            {' of it is still settling, from your last 14 days of clicks.'}
          </p>
        </>
      }
    />
  );
}
