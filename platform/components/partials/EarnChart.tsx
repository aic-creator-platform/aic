'use client';
/* AIC Creator Platform: the earnings tile's chart and 14-day bar. Pointing at the chart or at a day of the bar
   reads that day in the head and puts the crosshair on it; the chart takes the arrow keys, Home and End, and the
   bar is one tab stop with arrow keys between days. */
import { useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { LineChart, compactFigure, dayAt } from '@/components/ui/LineChart';
import { Money } from '@/components/ui/Money';
import { cx } from '@/lib/cx';
import { dayNames, groups, moneyText, round10, withEstimate } from '@/lib/format';
import { stepFor, useRovingFocus } from '@/lib/hooks/useFocus';
import { windowTone } from '@/lib/tones';
import type { EarningsSeries } from '@/lib/types';

export function EarnChart({
  earnings,
  figure,
  start,
}: {
  earnings: EarningsSeries;
  figure: ReactNode;
  /** the first day of the series, "2026-11-07" */
  start?: string;
}) {
  const C = earnings.commission;
  const P = earnings.commissionProjected;
  const FIN = earnings.finalDays;
  const N = C.length;
  const names = dayNames(
    N,
    start ? new Date(+start.slice(0, 4), +start.slice(5, 7) - 1, +start.slice(8, 10)) : undefined,
  );
  const windowDays = names.map((_d, i) => i).slice(FIN);
  const svg = useRef<SVGSVGElement>(null);
  const [day, setDay] = useState<number | null>(null);
  const [at, setAt] = useState(N - 1);
  const [live, setLive] = useState('');
  const roving = useRovingFocus(windowDays.length);

  const said = (i: number) =>
    i < FIN
      ? names[i] + ': ' + moneyText(C[i]) + ', final'
      : names[i] +
        ': ' +
        moneyText(C[i]) +
        ' so far, day ' +
        (N - i) +
        ' of 14, about $' +
        groups(round10(P[i - FIN])) +
        ' projected';

  const onPlotKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const to = stepFor(e.key, at, N);
    if (to === null) return;
    e.preventDefault();
    setAt(to);
    setDay(to);
    setLive(said(to));
  };

  return (
    <section className="m-tile m-earn" aria-labelledby="earn-label">
      <div className="m-earn__in">
        {figure}
        <div className="m-earn__read" aria-hidden="true">
          {day === null ? (
            <span className="u-meta">{names[0] + ' to ' + names[N - 1] + '. Point at a day to read it.'}</span>
          ) : day < FIN ? (
            <>
              <span className="m-earn__date">{names[day]}</span>
              <span className="m-earn__readValue a-amount">
                <Money v={C[day]} />
              </span>
              <span className="m-earn__readMeta">
                <span className="a-status -final">Final</span>
              </span>
            </>
          ) : (
            <>
              <span className="m-earn__date">{names[day]}</span>
              <span className="m-earn__readValue a-amount -settling">
                <Money v={C[day]} />
              </span>
              <span className="m-earn__readMeta">
                {'so far, day ' + (N - day) + ' of 14, about $' + groups(round10(P[day - FIN])) + ' projected'}
              </span>
            </>
          )}
        </div>
      </div>
      <div
        className="m-earn__plot"
        tabIndex={0}
        role="img"
        aria-label="Commission by day, last 30 days. The last 14 days are still settling. Use the arrow keys to read each day."
        onPointerMove={(e) => setDay(dayAt(svg.current, e.clientX, N))}
        onPointerLeave={() => setDay(null)}
        onFocus={() => setDay(at)}
        onBlur={() => setDay(null)}
        onKeyDown={onPlotKey}
      >
        <LineChart
          ref={svg}
          id="ce"
          className="m-earn__chart"
          values={C}
          settleFrom={FIN}
          band
          top={28}
          proj={withEstimate(C, P, FIN)}
          cross={day === null ? null : { i: day, v: C[day] }}
          format={(v) => compactFigure(v, true)}
          tip={
            day === null
              ? null
              : day < FIN
                ? [names[day], moneyText(C[day]) + ', final']
                : [names[day], moneyText(C[day]) + ' so far', 'about $' + groups(round10(P[day - FIN])) + ' projected']
          }
        />
      </div>
      <div className="m-earn__under">
        <p className="m-earn__start" aria-hidden="true">
          {names[0]}
        </p>
        <div className="m-window14 m-earn__window">
          <div className="m-window14__bar" role="group" aria-label="The last 14 days of clicks, oldest first">
            {windowDays.map((i, k) => {
              const props = roving.itemProps(k);
              return (
                <button
                  key={i}
                  {...props}
                  className={cx('m-window14__day', day === i && 'is-active')}
                  type="button"
                  style={windowTone(windowDays.length - k)}
                  aria-label={
                    names[i] +
                    ', day ' +
                    (windowDays.length - k) +
                    ' of ' +
                    windowDays.length +
                    ', ' +
                    moneyText(C[i]) +
                    ' reported so far'
                  }
                  onMouseEnter={() => setDay(i)}
                  onFocus={() => setDay(i)}
                  onClick={() => setDay(i)}
                  onMouseLeave={(e) => document.activeElement !== e.currentTarget && setDay(null)}
                  onBlur={() => setDay(null)}
                />
              );
            })}
          </div>
          <p className="m-window14__ends" aria-hidden="true">
            <span>{names[FIN]}</span>
            <span>Today</span>
          </p>
        </div>
      </div>
      <div className="m-earn__in m-earn__foot">
        <p className="m-earn__legend" aria-hidden="true">
          <span className="m-chartTile__key">
            <i />
            Final
          </span>
          <span className="m-chartTile__key">
            <i className="-dot" />
            Still settling
          </span>
          <span className="m-chartTile__key">
            <i className="-proj" />
            Projected
          </span>
        </p>
        <p className="m-earn__note u-note">
          Attribution data uses a 14 day window, so sales figures keep updating for two weeks after each click.
        </p>
      </div>
      <p className="sr-only" aria-live="polite">
        {live}
      </p>
    </section>
  );
}
