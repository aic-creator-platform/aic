'use client';
/* AIC Creator Platform: a small info tip beside a KPI label (R32): what the figure is, its period, its source and
   whether it settles. A real button: hover or focus shows the tip, a tap toggles it, Escape hides it. The tip is
   the button's description, so a screen reader reads it with the button. */
import { useId, useState } from 'react';
import { cx } from '@/lib/cx';

export function InfoTip({
  label,
  children,
  align = 'start',
  className,
}: {
  /** what the tip is about, for the button's name: "Final sales" reads "About Final sales" */
  label: string;
  /** the definition: what, period, source, settling */
  children: React.ReactNode;
  align?: 'start' | 'end';
  className?: string;
}) {
  const id = useId();
  const [open, setOpen] = useState(false);
  return (
    <span
      className={cx('a-infoTip', '-' + align, open && 'is-open', className)}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        className="a-infoTip__btn"
        aria-label={'About ' + label}
        aria-describedby={id}
        aria-expanded={open ? 'true' : 'false'}
        onClick={() => setOpen((o) => !o)}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={(e) => {
          if (e.key === 'Escape' && open) {
            e.stopPropagation();
            setOpen(false);
          }
        }}
      >
        <svg className="a-svg" aria-hidden="true" viewBox="0 0 16 16">
          <circle cx="8" cy="8" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.3" />
          <path d="M8 7.2v4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="8" cy="4.9" r=".95" fill="currentColor" />
        </svg>
      </button>
      <span role="tooltip" id={id} className="a-infoTip__tip">
        {children}
      </span>
    </span>
  );
}
