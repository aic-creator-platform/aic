'use client';
/* AIC Creator Platform: the chart every screen shares; final days solid, the last 14 days dotted, the estimate as a
   faint band (2b note 3). Drawn in the SVG's own pixels, so it waits for the first measure and redraws when the
   element changes size. `cross` places the crosshair on one day (the owner handles pointer and keys).

   R17: daily figures draw as steps (each day one flat stretch, no line inventing values between days), with a
   y-axis of round values and light gridlines, and `tip` draws a tip with the exact figures beside the crosshair.
   The small decorative charts (stretch) keep the plain line without an axis. */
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
  /** y-axis and gridlines (default: on, except stretched charts) */
  axis?: boolean;
  /** steps for daily figures (default: on, except stretched charts) */
  step?: boolean;
  /** the axis labels' format (default: compact counts, "8.2K") */
  format?: (v: number) => string;
  /** the lines of the tip at the crosshair: the day, then its exact figures */
  tip?: string[] | null;
};

const f1 = (v: number) => v.toFixed(1);

/** "$18.4K", "8.2K", "$940" */
export function compactFigure(v: number, money = false): string {
  const p = money ? '$' : '';
  if (v >= 1e6) return p + (v / 1e6).toFixed(1).replace(/\.0$/, '') + 'M';
  if (v >= 1e4) return p + Math.round(v / 1e3) + 'K';
  if (v >= 1e3) return p + (v / 1e3).toFixed(1).replace(/\.0$/, '') + 'K';
  return p + Math.round(v);
}

/** round values for about four gridlines, from 0 to at least max */
export function niceTicks(max: number, count = 4): number[] {
  if (!(max > 0)) return [0, 1];
  const raw = max / count;
  const mag = Math.pow(10, Math.floor(Math.log10(raw)));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw) ?? raw;
  const out: number[] = [];
  for (let v = 0; v < max + step * 0.999; v += step) out.push(+v.toFixed(6));
  return out;
}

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
  axis = !stretch,
  step = !stretch,
  format = (v) => compactFigure(v),
  tip = null,
}: ChartProps) {
  const own = useRef<SVGSVGElement>(null);
  const { width: w, height: h } = useElementSize(own);
  const setRef = (el: SVGSVGElement | null) => {
    own.current = el;
    if (typeof ref === 'function') ref(el);
    else if (ref) (ref as RefObject<SVGSVGElement | null>).current = el;
  };
  const padL = axis ? 46 : 0;
  const props = {
    className,
    'aria-hidden': true,
    focusable: 'false',
    'data-padl': padL,
    'data-step': step ? '1' : undefined,
  } as const;
  if (!w || !h) return <svg ref={setRef} {...props} />;

  const n = values.length;
  const from = settleFrom === undefined ? n : settleFrom;
  const all = proj ? values.concat(proj) : values;
  const dataMax = Math.max(...all);
  const ticks = axis ? niceTicks(dataMax * 1.04) : [];
  const max = axis ? ticks[ticks.length - 1] : dataMax * 1.12;
  const bottom = axis ? 1 : 2;
  const pw = w - padL;
  const cw = pw / n;
  const x = (i: number) => (step ? padL + (i + 0.5) * cw : padL + pw * (i / (n - 1)));
  const y = (v: number) => top + (h - top - bottom) * (1 - v / max);

  /* the points from day a to day b, joined on from day `join` (the edge between final and settling) */
  const pts = (arr: number[], a: number, b: number, join?: number): [number, number][] => {
    const out: [number, number][] = [];
    if (step) {
      if (join !== undefined) out.push([padL + (join + 1) * cw, y(arr[join])]);
      for (let i = a; i <= b; i++) out.push([padL + i * cw, y(arr[i])], [padL + (i + 1) * cw, y(arr[i])]);
    } else {
      if (join !== undefined) out.push([x(join), y(arr[join])]);
      for (let i = a; i <= b; i++) out.push([x(i), y(arr[i])]);
    }
    return out;
  };
  const d = (p: [number, number][]) => p.map((q, k) => (k ? 'L' : 'M') + f1(q[0]) + ' ' + f1(q[1])).join('');
  const area = (p: [number, number][]) =>
    p.length ? d(p) + 'L' + f1(p[p.length - 1][0]) + ' ' + h + 'L' + f1(p[0][0]) + ' ' + h + 'Z' : '';
  const settles = from < n;
  const allSettle = from <= 0; /* a date range wholly inside the 14 days: nothing is final yet */
  const last = allSettle ? 0 : settles ? from - 1 : n - 1;
  const edge = step ? (allSettle ? padL : padL + (last + 1) * cw) : x(last);
  const finPts = allSettle ? [] : pts(values, 0, last);
  const setFirst = allSettle ? 0 : last + 1;
  const setJoin = allSettle ? undefined : last;
  const setPts = settles ? pts(values, setFirst, n - 1, setJoin) : [];
  const projPts = settles && proj ? pts(proj, setFirst, n - 1, setJoin) : [];

  /* the tip: beside the crosshair, flipped to its left near the right edge */
  let tipBox = null;
  if (cross && tip && tip.length) {
    const tw = Math.max(...tip.map((t) => t.length)) * 6.6 + 20;
    const th = tip.length * 17 + 12;
    const cx0 = x(cross.i);
    const tx = cx0 + 12 + tw > w ? cx0 - 12 - tw : cx0 + 12;
    const ty = Math.max(2, Math.min(h - th - 2, y(cross.v) - th / 2));
    tipBox = (
      <g className="m-chartTip" transform={'translate(' + f1(tx) + ' ' + f1(ty) + ')'}>
        <rect className="m-chartTip__box" width={f1(tw)} height={f1(th)} rx="6" />
        {tip.map((t, k) => (
          <text key={k} className={k ? 'm-chartTip__val' : 'm-chartTip__day'} x="10" y={f1(20 + k * 17)}>
            {t}
          </text>
        ))}
      </g>
    );
  }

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
      {axis && (
        <g className="m-chartAxis">
          {ticks.map((t) => (
            <g key={t}>
              <line className="m-chartAxis__grid" x1={padL} x2={w} y1={f1(y(t))} y2={f1(y(t))} />
              <text className="m-chartAxis__label" x={padL - 8} y={f1(y(t) + 4)} textAnchor="end">
                {format(t)}
              </text>
            </g>
          ))}
        </g>
      )}
      {band && settles && (
        <>
          <rect className="m-chartTile__band" x={f1(edge)} y="0" width={f1(w - edge)} height={h} />
          <text className="m-chartTile__bandLabel" x={f1(edge + 12)} y="18">
            STILL SETTLING
          </text>
        </>
      )}
      {!allSettle && <path d={area(finPts)} fill={'url(#' + id + '-fin)'} />}
      {settles && (
        <>
          <path d={area(setPts)} fill={'url(#' + id + '-set)'} />
          {proj && (
            <path className="m-chartTile__projBand" d={d(projPts.concat(setPts.slice().reverse())) + 'Z'}>
              <title>{BAND_TIP}</title>
            </path>
          )}
          {!allSettle && <line className="m-chartTile__edge" x1={f1(edge)} x2={f1(edge)} y1={band ? 0 : top} y2={h} />}
        </>
      )}
      {!allSettle && <path className="m-chartTile__line" d={d(finPts)} />}
      {settles && (
        <>
          <path className="m-chartTile__line -settling" d={d(setPts)} />
          {proj && <path className={'m-chartTile__line ' + (projMain ? '-projected' : '-projLight')} d={d(projPts)} />}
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
      {tipBox}
    </svg>
  );
}

/** the day under the pointer, from the SVG's box (its axis gutter and step layout) */
export function dayAt(svg: SVGSVGElement | null, clientX: number, n: number): number {
  if (!svg) return n - 1;
  const r = svg.getBoundingClientRect();
  const padL = Number(svg.dataset.padl || 0);
  const pw = r.width - padL;
  const at = (clientX - r.left - padL) / pw;
  const i = svg.dataset.step ? Math.floor(at * n) : Math.round(at * (n - 1));
  return Math.max(0, Math.min(n - 1, i));
}
