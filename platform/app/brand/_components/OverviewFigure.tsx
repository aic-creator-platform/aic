'use client';
/* AIC Creator Platform: the overview's headline figure (Keel), the Final / Settling / Projected toggle (Opta) and
   the 14-day window bar. Copy: copy.md update 3, checkpoint 3 (a1): a range with nothing final yet says so in one
   line, and every "still settling" line names the range's own days. */
import { Estimate, Money } from '@/components/ui/Money';
import { Seg } from '@/components/ui/Seg';
import { ReadableWindow } from '@/components/ui/WindowBar';
import { windowDayLabel } from '@/lib/tones';
import { cx } from '@/lib/cx';
import { moneyText } from '@/lib/format';
import type { Overview, View } from '@/lib/overview';

const LABEL: Record<View, string> = {
  final: 'Final sales from creators',
  settling: 'Sales from creators, with settling',
  projected: 'Projected sales from creators',
};

const VIEWS: { value: View; label: string }[] = [
  { value: 'final', label: 'Final' },
  { value: 'settling', label: 'Settling' },
  { value: 'projected', label: 'Projected' },
];

function More({ o, view }: { o: Overview; view: View }) {
  const set = (
    <span className="a-amount -settling">
      <Money v={o.sales.set} />
    </span>
  );
  const lastN = ' from clicks in the last ' + o.settleDays + ' days.';
  const nothing = 'Nothing from ' + o.days[o.from] + ' to ' + o.days[29] + ' is final yet.';
  if (o.noneFinal) {
    if (view === 'final')
      return (
        <>
          {nothing + ' '}
          {set}
          {' is still settling' + lastN}
        </>
      );
    if (view === 'settling') return <>{nothing + ' Every click in this range is still inside its 14 day window.'}</>;
    return <>{'An estimate. ' + nothing}</>;
  }
  if (view === 'final')
    return (
      <>
        {set}
        {' more is still settling' + lastN}
      </>
    );
  if (view === 'settling')
    return (
      <>
        {set}
        {' of it is still settling' + lastN}
      </>
    );
  return (
    <>
      {'An estimate. Final so far: '}
      <span className="a-amount">
        <Money v={o.sales.fin} />
      </span>
      .
    </>
  );
}

export function OverviewFigure({
  o,
  daily,
  view,
  shownView,
  swapping,
  onView,
}: {
  o: Overview;
  /** reported sales by day, all 30 days (the window bar's labels) */
  daily: number[];
  /** the pressed option (answers at once) */
  view: View;
  /** what the figure shows (after the swap) */
  shownView: View;
  swapping: boolean;
  onView: (v: View) => void;
}) {
  const v = o.valueFor('sales', shownView);
  const windowDays = o.days.slice(o.finalDays);
  const n = o.settleDays;
  return (
    <section className={cx('m-figure', swapping && 'is-swapping')} aria-labelledby="fig-label">
      <div className="m-figure__main">
        <h2 className="m-figure__label" id="fig-label">
          {LABEL[shownView]}
        </h2>
        <div className="m-figure__top">
          <p className={cx('m-figure__value a-amount', shownView === 'projected' && '-projected')}>
            {shownView === 'projected' ? <Estimate v={v} /> : <Money v={v} />}
          </p>
          <div className="m-figure__seg">
            <Seg options={VIEWS} value={view} onChange={onView} label="Show sales as" />
          </div>
        </div>
        <p className="m-figure__more">
          <More o={o} view={shownView} />
        </p>
        <ReadableWindow
          days={windowDays.map((d, k) => ({
            label: windowDayLabel(d, k, windowDays.length, moneyText(daily[o.finalDays + k])),
            age: windowDays.length - k,
          }))}
          show={n}
          seven={n < 14}
          barLabel={'The last ' + n + ' days of clicks, oldest first'}
          rest={
            <>
              <span>{o.days[30 - n]}</span>
              <span>Today</span>
            </>
          }
        />
        <p className="m-figure__note u-note">
          Attribution data uses a 14 day window, so sales figures keep updating for two weeks after each click.
        </p>
      </div>
    </section>
  );
}
