'use client';
/* AIC Creator Platform: admin analytics, the chosen range's totals across all brands (R15, R32). Worked out from
   the weekly trend figures (each week spread over its days), with the monthly figures for days outside those weeks,
   so the tiles agree with the charts and tables below. Each delta names its comparison ("vs Oct 4 to Nov 2"). */
import { useDateRange } from '@/components/providers/DateRangeProvider';
import { InfoTip } from '@/components/ui/InfoTip';
import { cx } from '@/lib/cx';
import { groups, moneyText } from '@/lib/format';
import { addDays, overlapShare, pctChange, periodDays, type Span } from '@/lib/range';
import type { TableData } from '@/lib/types';

const METRICS: { col: string; money: boolean; tip: string }[] = [
  {
    col: 'Sales',
    money: true,
    tip: 'Amazon sales attributed to creator links, all brands, in the chosen range. Source: Amazon Attribution. Sales from the last 14 days are still settling and can still rise.',
  },
  {
    col: 'Clicks',
    money: false,
    tip: 'Clicks on creator tracking links, all brands, in the chosen range. Source: Amazon Attribution. Clicks are final the day after.',
  },
  {
    col: 'Creator earnings',
    money: true,
    tip: 'Commission creators earned on those sales, in the chosen range, before retainers. It settles with the sales it comes from.',
  },
];

function num(t: string): number {
  const m = t.match(/[\d,]+(?:\.\d+)?/);
  return m ? parseFloat(m[0].replace(/,/g, '')) : 0;
}

function totalFor(weekly: TableData, monthly: TableData, col: string, s: Span): number {
  const part = (t: TableData, span: Span | null) => {
    if (!span || span.start > span.end) return 0;
    const ci = t.head.indexOf(col);
    return t.rows.reduce((acc, r) => {
      const p = periodDays(r[0]);
      return p ? acc + num(r[ci]) * overlapShare(p, span) : acc;
    }, 0);
  };
  const first = periodDays(weekly.rows[0][0])!.start;
  const last = periodDays(weekly.rows[weekly.rows.length - 1][0])!.end;
  const inWeeks = { start: s.start > first ? s.start : first, end: s.end < last ? s.end : last };
  const before = { start: s.start, end: s.end < first ? s.end : addDays(first, -1) };
  const after = { start: s.start > last ? s.start : addDays(last, 1), end: s.end };
  return part(weekly, inWeeks) + part(monthly, before) + part(monthly, after);
}

export function RangeKpis({ weekly, monthly }: { weekly: TableData; monthly: TableData }) {
  const { range, comparison, vs } = useDateRange();
  return (
    <div className="m-rangeKpis" aria-live="polite">
      {METRICS.map((m) => {
        const now = totalFor(weekly, monthly, m.col, range);
        const before = comparison ? totalFor(weekly, monthly, m.col, comparison) : 0;
        const pct = comparison ? pctChange(now, before) : null;
        const show = (v: number) => (m.money ? moneyText(v) : groups(Math.round(v)));
        return (
          <section className="m-card m-rangeKpi" key={m.col}>
            <h2 className="m-rangeKpi__label">
              {m.col}
              <InfoTip label={m.col}>{m.tip}</InfoTip>
            </h2>
            <p className="m-rangeKpi__value a-amount">{show(now)}</p>
            <p className="m-rangeKpi__meta">
              {comparison ? (
                pct === null ? (
                  <span>{vs + ': no figures yet'}</span>
                ) : (
                  <>
                    <span className={cx('m-rangeKpi__delta', pct > 0 ? '-up' : pct < 0 ? '-down' : '-flat')}>
                      {(pct > 0 ? '+' : pct < 0 ? '−' : '') + Math.abs(pct) + '%'}
                    </span>
                    <span>{vs + ' (' + show(before) + ')'}</span>
                  </>
                )
              ) : (
                <span>{range.dates}</span>
              )}
            </p>
          </section>
        );
      })}
    </div>
  );
}
