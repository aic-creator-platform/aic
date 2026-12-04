'use client';
/* AIC Creator Platform: views per day as bars on a zero baseline, with a y-axis, gridlines and day labels (a bar
   per day, so nothing suggests values between days). Hover a bar, or focus the chart and use the arrow keys, to
   read a day. Drawn at the measured width so labels never stretch. */
import { useRef, useState, type KeyboardEvent } from 'react';
import { useElementSize } from '@/lib/hooks/useMedia';
import { groups } from '@/lib/format';
import { compact } from '@/lib/media';
import { cx } from '@/lib/cx';

/** a round step so the axis reads 0, 20K, 40K ... */
function niceMax(max: number, ticks: number): { top: number; step: number } {
  if (max <= 0) return { top: ticks, step: 1 };
  const raw = max / ticks;
  const mag = Math.pow(10, Math.floor(Math.log10(raw)));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw) ?? 10 * mag;
  return { top: step * ticks, step };
}

export function ViewsChart({
  labels,
  values,
  posts,
  label,
  height = 240,
  small = false,
  unit = 'views',
}: {
  labels: string[];
  values: number[];
  posts?: number[];
  label: string;
  height?: number;
  small?: boolean;
  /** what a value counts, for the day readout */
  unit?: string;
}) {
  const box = useRef<HTMLDivElement>(null);
  const { width } = useElementSize(box);
  const [at, setAt] = useState<number | null>(null);
  const n = values.length;
  const ticks = small ? 2 : 4;
  const { top, step } = niceMax(Math.max(0, ...values), ticks);
  const left = small ? 36 : 48;
  const bottom = 24;
  const plotW = Math.max(0, width - left - 4);
  const plotH = height - bottom - 8;
  const slot = n ? plotW / n : 0;
  const bar = Math.max(2, Math.min(slot * 0.72, 28));
  const y = (v: number) => 8 + plotH - (v / top) * plotH;
  const every = Math.max(1, Math.ceil(n / Math.max(2, Math.floor(plotW / (small ? 64 : 72)))));

  const read = (i: number) =>
    labels[i] +
    ': ' +
    groups(values[i]) +
    ' ' +
    unit +
    (posts ? ', ' + (posts[i] === 1 ? '1 post' : posts[i] + ' posts') : '');

  const onKey = (e: KeyboardEvent) => {
    const cur = at ?? n - 1;
    const next =
      e.key === 'ArrowLeft'
        ? Math.max(0, cur - 1)
        : e.key === 'ArrowRight'
          ? Math.min(n - 1, cur + 1)
          : e.key === 'Home'
            ? 0
            : e.key === 'End'
              ? n - 1
              : null;
    if (next === null) return;
    e.preventDefault();
    setAt(next);
  };

  return (
    <div
      ref={box}
      className={cx('m-viewsChart', small && '-small')}
      style={{ height }}
      tabIndex={0}
      role="group"
      aria-label={label + '. Use the left and right arrow keys to read each day.'}
      onKeyDown={onKey}
      onFocus={() => setAt((a) => a ?? n - 1)}
      onBlur={() => setAt(null)}
      onMouseLeave={() => setAt(null)}
      onMouseMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        const i = Math.floor((e.clientX - r.left - left) / slot);
        setAt(i >= 0 && i < n ? i : null);
      }}
    >
      {width > 0 && (
        <svg width={width} height={height} aria-hidden="true">
          {Array.from({ length: ticks + 1 }, (_, t) => {
            const v = t * step;
            return (
              <g key={t} className="m-viewsChart__grid">
                <line x1={left} x2={width} y1={y(v)} y2={y(v)} />
                <text x={left - 8} y={y(v)} dy="0.32em" textAnchor="end">
                  {compact(v)}
                </text>
              </g>
            );
          })}
          {values.map((v, i) => {
            const x = left + i * slot + (slot - bar) / 2;
            const h = Math.max(v > 0 ? 1 : 0, (v / top) * plotH);
            return (
              <rect
                key={i}
                className={cx('m-viewsChart__bar', at === i && 'is-at')}
                x={x}
                y={8 + plotH - h}
                width={bar}
                height={h}
                rx={Math.min(3, bar / 3)}
              />
            );
          })}
          {labels.map((l, i) =>
            (n - 1 - i) % every === 0 ? (
              <text
                key={i}
                className="m-viewsChart__x"
                x={left + i * slot + slot / 2}
                y={height - 6}
                textAnchor={i === n - 1 ? 'end' : 'middle'}
              >
                {l}
              </text>
            ) : null,
          )}
        </svg>
      )}
      {at !== null && width > 0 && (
        <div
          className="m-viewsChart__tip"
          style={{
            left: Math.min(Math.max(left + at * slot + slot / 2, 70), width - 70),
            top: Math.max(0, y(values[at]) - 8),
          }}
        >
          <span>
            <strong>{groups(values[at])}</strong> views
          </span>
          <small>
            {labels[at]}
            {posts ? ' · ' + (posts[at] === 1 ? '1 post' : posts[at] + ' posts') : ''}
          </small>
        </div>
      )}
      <p className="sr-only" aria-live="polite">
        {at !== null ? read(at) : ''}
      </p>
    </div>
  );
}
