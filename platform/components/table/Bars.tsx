/* AIC Creator Platform: one metric of a trend table as an SVG bar chart (tables.py render_bars).
   Final in the chart ink; the settling part as a pale bar with a dotted top (the settling grammar). */
import { Fragment } from 'react';
import type { TableData } from '@/lib/types';

function num(t: string): number {
  const m = t.match(/[\d,]+(?:\.\d+)?/);
  return m ? parseFloat(m[0].replace(/,/g, '')) : 0;
}

/** Python's "%.1f" */
const f1 = (v: number) => v.toFixed(1);

export function Bars({ data, col, per = 'week' }: { data: TableData; col: string; per?: string }) {
  const { head, rows } = data;
  const ci = head.indexOf(col),
    si = head.indexOf('Style');
  const money = col !== 'Clicks';
  const vals = rows.map((r) => {
    const cell = r[ci],
      style = r[si].toLowerCase();
    const total = num(cell);
    const m = cell.match(/of it \$([\d,]+(?:\.\d+)?) settling/);
    const settle = m ? parseFloat(m[1].replace(/,/g, '')) : style === 'settling' && money ? total : 0;
    return { label: r[0], total, settle };
  });
  const w = 100 * vals.length,
    h = 160,
    gap = 18;
  const top = Math.max(...vals.map((v) => v.total)) * 1.08;
  const bw = 100 - gap;
  const sr = rows.map((r) => r[0] + ': ' + r[ci]).join('; ');
  return (
    <figure className={'m-bars' + (vals.length <= 6 ? ' -few' : '')}>
      <figcaption className="sr-only">{col + ' by ' + per + ': ' + sr}</figcaption>
      <svg
        className="m-bars__svg"
        viewBox={'0 0 ' + w + ' ' + h}
        preserveAspectRatio="none"
        aria-hidden="true"
        focusable="false"
      >
        {vals.map((v, i) => {
          const x = i * 100 + gap / 2;
          const th = (h * v.total) / top,
            sh = (h * v.settle) / top,
            fh = th - sh;
          return (
            <Fragment key={i}>
              {fh > 0 ? (
                <rect className="m-bars__fin" x={f1(x)} y={f1(h - fh)} width={f1(bw)} height={f1(fh)} rx="2" />
              ) : null}
              {sh > 0 ? (
                <rect className="m-bars__set" x={f1(x)} y={f1(h - th)} width={f1(bw)} height={f1(sh)} rx="2" />
              ) : null}
              {sh > 0 ? (
                <line className="m-bars__dot" x1={f1(x)} x2={f1(x + bw)} y1={f1(h - th + 1)} y2={f1(h - th + 1)} />
              ) : null}
            </Fragment>
          );
        })}
      </svg>
      <div className="m-bars__axis" aria-hidden="true">
        {vals.map((v, i) => (
          <span key={i}>{v.label.split(' to ')[0]}</span>
        ))}
      </div>
    </figure>
  );
}
