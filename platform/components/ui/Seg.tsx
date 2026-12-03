'use client';
/* AIC Creator Platform: a segmented toggle (Final / Settling / Projected, Weekly / Monthly). The pill slides to the
   pressed option through the --i custom property. Controlled: the owner keeps the value. */
import type { CSSProperties } from 'react';
import { cx } from '@/lib/cx';

export type SegOption<V extends string> = { value: V; label: string };

export function Seg<V extends string>({
  options,
  value,
  onChange,
  label,
  className,
}: {
  options: SegOption<V>[];
  value: V;
  onChange: (value: V) => void;
  label: string;
  className?: string;
}) {
  const at = options.findIndex((o) => o.value === value);
  return (
    <div
      className={cx('a-seg', className)}
      role="group"
      aria-label={label}
      style={{ '--i': String(at) } as CSSProperties}
    >
      {options.map((o) => (
        <button
          key={o.value}
          className="a-seg__btn"
          type="button"
          aria-pressed={o.value === value ? 'true' : 'false'}
          onClick={() => o.value !== value && onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
