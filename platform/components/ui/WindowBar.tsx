'use client';
/* AIC Creator Platform: a 14-day window bar you can read (the brand overview's figure, the Home brand card).
   One tab stop; the arrow keys, Home and End move between days. Pointing at or focusing a day rewrites the line
   under the bar ("Nov 24, day 9 of 14: $1,464.42 reported so far"); leaving it puts the ends back.
   `show` keeps only the newest days (a Last 7 days range hides the older ones, checkpoint 3 a1). */
import { useState, type ReactNode } from 'react';
import { cx } from '@/lib/cx';
import { useRovingFocus } from '@/lib/hooks/useFocus';
import { windowTone } from '@/lib/tones';

export type WindowDay = { label: string; age: number };

function readout(label: string): ReactNode {
  const m = label.match(/^(.*), (\$[\d,.]+) (.*)$/);
  if (!m) return null;
  return (
    <span>
      {m[1] + ': '}
      <span className="a-amount -settling">{m[2]}</span>
      {' ' + m[3]}
    </span>
  );
}

export function ReadableWindow({
  days,
  rest,
  show = days.length,
  barLabel,
  seven = false,
  className,
}: {
  days: WindowDay[];
  /** the line under the bar while no day is read: its two ends */
  rest: ReactNode;
  show?: number;
  barLabel: string;
  seven?: boolean;
  className?: string;
}) {
  const first = days.length - show;
  const roving = useRovingFocus(show);
  const [reading, setReading] = useState<number | null>(null);
  return (
    <div className={cx('m-window14', className)}>
      <div className={cx('m-window14__bar', seven && '-seven')} role="group" aria-label={barLabel}>
        {days.map((d, k) => {
          const v = k - first;
          const props = v >= 0 ? roving.itemProps(v) : { tabIndex: -1 };
          return (
            <button
              key={k}
              {...props}
              className={cx('m-window14__day', reading === k && 'is-active')}
              type="button"
              style={windowTone(d.age)}
              aria-label={d.label}
              hidden={v < 0}
              onMouseEnter={() => setReading(k)}
              onFocus={() => setReading(k)}
              onMouseLeave={() => setReading(null)}
              onBlur={() => setReading(null)}
            />
          );
        })}
      </div>
      <p className="m-window14__ends">{reading !== null ? readout(days[reading].label) : rest}</p>
    </div>
  );
}
