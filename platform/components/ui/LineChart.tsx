'use client';
/* AIC Creator Platform: the line chart every screen shares; final days solid, the last 14 days dotted, the estimate
   as a faint band (2b note 3). Drawn in the SVG's own pixels, so it waits for the first measure and redraws when
   the element changes size. `cross` places the crosshair on one day (the owner handles pointer and keys). */
import type { Ref, RefObject } from 'react';
import { useRef } from 'react';
import { useElementSize } from '@/lib/hooks/useMedia';

export const BAND_TIP = 'Where settling days are likely to end up, so recent days don’t read as a drop in sales.';

export type ChartProps = {
  values: number[];
  /** the first settling day; values.length means nothing settles (clicks) */
  settleFrom?: number;
  /** a full-length series whose settling days hold the estimate */
  proj?: number[] | null;
  band?: boolean;
  top?: number;
  projMain?: boolean;
  /** gradient ids are <id>-fin and <id>-set */
  id: string;
  className: string;
  /** stretch to the box (the small Home charts) */
  stretch?: boolean;
  cross?: { i: number; v: number } | null;
  ref?: Ref<SVGSVGElement>;
};

const f1 = (v: number) => v.toFixed(1);

export function LineChart({
  values,
  settleFrom,
  proj = null,
  band = false,
  top = 6,
  projMain = false,
  id,
  className,
  stretch = false,
  cross = null,
  ref,
}: ChartProps) {
  const own = useRef<SVGSVGElement>(null);
  const { width: w, height: h } = useElementSize(own);
  const setRef = (el: SVGSVGElement | null) => {
    own.current = el;
    if (typeof ref === 'function') ref(el);
    else if (ref) (ref as RefObject<SVGSVGElement | null>).current = el;
  };
  const props = { className, 'aria-hidden': true, focusable: 'false' } as const;
  if (!w || !h) return <svg ref={setRef} {...props} />;

  const n = values.length;
  const from = settleFrom === undefined ? n : settleFrom;
  const all = proj ? values.concat(proj) : values;
  const max = Math.max(...all) * 1.12;
  const bottom = 2;
  const x = (i: number) => w * (i / (n - 1));
  const y = (v: number) => top + (h - top - bottom) * (1 - v / max);
  const path = (arr: number[], a: number, b: number) => {
    let d = '';
    for (let i = a; i <= b; i++) d += (i === a ? 'M' : 'L') + f1(x(i)) + ' ' + f1(y(arr[i]));
    return d;
  };
  const back = (arr: number[], a: number, b: number) => {
    let d = '';
    for (let i = b; i >= a; i--) d += 'L' + f1(x(i)) + ' ' + f1(y(arr[i]));
    return d;
  };
  const area = (arr: number[], a: number, b: number) =>
    path(arr, a, b) + 'L' + f1(x(b)) + ' ' + h + 'L' + f1(x(a)) + ' ' + h + 'Z';
  const settles = from < n;
  const allSettle = from <= 0; /* a date range wholly inside the 14 days: nothing is final yet */
  const last = allSettle ? 0 : settles ? from - 1 : n - 1;
  const edge = x(last);

  return (
    <svg ref={setRef} {...props} viewBox={'0 0 ' + w + ' ' + h} preserveAspectRatio={stretch ? 'none' : undefined}>
      <defs>
        {/* rebrand 2026-12-03: the area fill is flat (no UI gradients; glow belongs to the logo only) */}
        <linearGradient id={id + '-fin'} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: 'var(--c-accent-ink)' }} stopOpacity=".08" />
          <stop offset="1" style={{ stopColor: 'var(--c-accent-ink)' }} stopOpacity=".08" />
        </linearGradient>
        <linearGradient id={id + '-set'} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: 'var(--c-accent-ink)' }} stopOpacity=".04" />
          <stop offset="1" style={{ stopColor: 'var(--c-accent-ink)' }} stopOpacity=".04" />
        </linearGradient>
      </defs>
      {band && settles && (
        <>
          <rect className="m-chartTile__band" x={f1(edge)} y="0" width={f1(w - edge)} height={h} />
          <text className="m-chartTile__bandLabel" x={f1(edge + 12)} y="18">
            STILL SETTLING
          </text>
        </>
      )}
      {!allSettle && <path d={area(values, 0, last)} fill={'url(#' + id + '-fin)'} />}
      {settles && (
        <>
          <path d={area(values, last, n - 1)} fill={'url(#' + id + '-set)'} />
          {proj && (
            <path className="m-chartTile__projBand" d={path(proj, last, n - 1) + back(values, last, n - 1) + 'Z'}>
              <title>{BAND_TIP}</title>
            </path>
          )}
          {!allSettle && <line className="m-chartTile__edge" x1={f1(edge)} x2={f1(edge)} y1={band ? 0 : top} y2={h} />}
        </>
      )}
      {!allSettle && <path className="m-chartTile__line" d={path(values, 0, last)} />}
      {settles && (
        <>
          <path className="m-chartTile__line -settling" d={path(values, last, n - 1)} />
          {proj && (
            <path
              className={'m-chartTile__line ' + (projMain ? '-projected' : '-projLight')}
              d={path(proj, last, n - 1)}
            />
          )}
        </>
      )}
      <g display={cross ? 'inline' : 'none'}>
        <line
          className="m-chartTile__cross"
          x1={cross ? x(cross.i) : 0}
          x2={cross ? x(cross.i) : 0}
          y1={cross ? y(cross.v) : 0}
          y2={h}
        />
        <circle className="m-chartTile__dot" r="4" cx={cross ? x(cross.i) : 0} cy={cross ? y(cross.v) : 0} />
      </g>
    </svg>
  );
}

/** the day under the pointer, from the SVG's box */
export function dayAt(svg: SVGSVGElement | null, clientX: number, n: number): number {
  if (!svg) return n - 1;
  const r = svg.getBoundingClientRect();
  return Math.max(0, Math.min(n - 1, Math.round(((clientX - r.left) / r.width) * (n - 1))));
}
