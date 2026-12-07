'use client';
/* AIC Creator Platform: the overview's headline figure (Keel), the Final / Settling / Projected toggle (Opta) and
   the 14-day window bar. Copy: copy.md update 3, checkpoint 3 (a1): a range with nothing final yet says so in one
   line, and every "still settling" line names the range's own days. */
import { HeroSpark } from '@/components/ui/HeroSpark';
import { InfoTip } from '@/components/ui/InfoTip';
import { Estimate, Money } from '@/components/ui/Money';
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

export const VIEWS: { value: View; label: string }[] = [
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
  shownView,
  swapping,
}: {
  o: Overview;
  /** reported sales by day, all 30 days (the soft area behind the figure) */
  daily: number[];
  /** what the figure shows (after the swap) */
  shownView: View;
  swapping: boolean;
}) {
  const v = o.valueFor('sales', shownView);
  return (
    <section className={cx('m-figure s-hero', swapping && 'is-swapping')} aria-labelledby="fig-label">
      <div className="s-hero__label">
        <h2 className="m-figure__label" id="fig-label">
          {LABEL[shownView]}
        </h2>
        <span aria-hidden="true">·</span>
        <span>{o.dates}</span>
        <InfoTip label="these sales">
          Sales Amazon reports for clicks on your creators&apos; links. A click&apos;s sales can still change for 14
          days (returns and late purchases), so the last 14 days are settling. Final figures stop changing.
        </InfoTip>
      </div>
      <p className={cx('m-figure__value s-hero__value a-amount', shownView === 'projected' && '-projected')}>
        {shownView === 'projected' ? <Estimate v={v} /> : <Money v={v} sym />}
      </p>
      <p className="m-figure__more s-hero__line">
        <span>
          <More o={o} view={shownView} />
        </span>
      </p>
      <HeroSpark
        values={daily.slice(o.from)}
        labels={o.days.slice(o.from)}
        split={Math.max(0, o.finalDays - o.from)}
        name="Sales by day"
      />
    </section>
  );
}

/** the 14 day window, day by day: in the overview's details */
export function SettlingWindow({ o, daily }: { o: Overview; daily: number[] }) {
  const windowDays = o.days.slice(o.finalDays);
  const n = o.settleDays;
  return (
    <section className="m-tile m-settleWindow" aria-label="Sales still settling, day by day">
      <p className="m-settleWindow__title">Still settling, day by day</p>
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
    </section>
  );
}
