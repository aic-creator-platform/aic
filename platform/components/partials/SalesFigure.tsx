'use client';
/* AIC Creator Platform: a sales figure with its Final / Settling / Projected toggle, on fixed figures (a campaign's
   detail head). The figure fades, changes and comes back (180ms). */
import { Estimate, Money } from '@/components/ui/Money';
import { Seg } from '@/components/ui/Seg';
import { cx } from '@/lib/cx';
import { useViewSwap } from '@/lib/hooks/useViewSwap';

type View = 'final' | 'settling' | 'projected';

export const VIEWS: { value: View; label: string }[] = [
  { value: 'final', label: 'Final' },
  { value: 'settling', label: 'Settling' },
  { value: 'projected', label: 'Projected' },
];

export const FIGURE_LABEL: Record<View, string> = {
  final: 'Final sales from creators',
  settling: 'Sales from creators, with settling',
  projected: 'Projected sales from creators',
};

/** the line under the figure for a view */
export function FigureMore({ view, final, settling }: { view: View; final: number; settling: number }) {
  if (view === 'projected')
    return (
      <>
        {'An estimate. Final so far: '}
        <span className="a-amount">
          <Money v={final} />
        </span>
        .
      </>
    );
  return (
    <>
      <span className="a-amount -settling">
        <Money v={settling} />
      </span>
      {view === 'final'
        ? ' more is still settling from clicks in the last 14 days.'
        : ' of it is still settling from clicks in the last 14 days.'}
    </>
  );
}

export function SalesFigure({
  label,
  final,
  settling,
  projected,
}: {
  label: string;
  final: number;
  settling: number;
  projected: number;
}) {
  const v = useViewSwap<View>('final');
  const shown = v.shown;
  return (
    <section className={cx('m-figure -tight', v.swapping && 'is-swapping')} aria-label={label}>
      <div className="m-figure__main">
        <p className="m-figure__label">{FIGURE_LABEL[shown]}</p>
        <div className="m-figure__top">
          <p className={cx('m-figure__value a-amount', shown === 'projected' && '-projected')} aria-live="polite">
            {shown === 'projected' ? (
              <Estimate v={projected} />
            ) : (
              <Money v={shown === 'final' ? final : final + settling} />
            )}
          </p>
          <div className="m-figure__seg">
            <Seg options={VIEWS} value={v.value} onChange={v.set} label="Show sales as" />
          </div>
        </div>
        <p className="m-figure__more">
          <FigureMore view={shown} final={final} settling={settling} />
        </p>
        <p className="m-figure__note u-note">
          Attribution data uses a 14 day window, so sales figures keep updating for two weeks after each click.
        </p>
      </div>
    </section>
  );
}
