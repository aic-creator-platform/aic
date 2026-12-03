'use client';
/* AIC Creator Platform: the Home brand card's crop of the overview figure. Its Final / Settling / Projected toggle
   works on the crop's own figures, and its 14-day bar reads each day. */
import { FIGURE_LABEL, FigureMore, VIEWS } from '@/components/partials/SalesFigure';
import { Estimate, Money } from '@/components/ui/Money';
import { Seg } from '@/components/ui/Seg';
import { ReadableWindow } from '@/components/ui/WindowBar';
import { cx } from '@/lib/cx';
import { useViewSwap } from '@/lib/hooks/useViewSwap';

type View = 'final' | 'settling' | 'projected';

export function BrandCardDemo({
  final,
  settling,
  projected,
  days,
  firstDay,
}: {
  final: number;
  settling: number;
  projected: number;
  /** the 14 settling days: their accessible labels, oldest first */
  days: string[];
  firstDay: string;
}) {
  const v = useViewSwap<View>('final');
  const shown = v.shown;
  return (
    <div className={cx('m-brandCard__crop', v.swapping && 'is-swapping')}>
      <div className="m-brandCard__cropHead">
        <p className="m-brandCard__label">{FIGURE_LABEL[shown]}</p>
        <Seg options={VIEWS} value={v.value} onChange={v.set} label="Show sales as" className="m-brandCard__seg" />
      </div>
      <p className={cx('m-brandCard__fig a-amount', shown === 'projected' && '-projected')} aria-live="polite">
        {shown === 'projected' ? (
          <Estimate v={projected} />
        ) : (
          <Money v={shown === 'final' ? final : final + settling} />
        )}
      </p>
      <p className="m-brandCard__more">
        <FigureMore view={shown} final={final} settling={settling} />
      </p>
      <ReadableWindow
        days={days.map((label, k) => ({ label, age: days.length - k }))}
        barLabel="The last 14 days of clicks, oldest first"
        rest={
          <>
            <span>{firstDay}</span>
            <span>Today</span>
          </>
        }
      />
      <p className="u-note m-brandCard__note">
        Attribution data uses a 14 day window, so sales figures keep updating for two weeks after each click.
      </p>
    </div>
  );
}
