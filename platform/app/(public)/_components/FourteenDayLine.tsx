'use client';
/* AIC Creator Platform: the 14-day line, the window bar at display size. One sale moves from settling to final as
   the days pass: point at, tap or arrow through a day and the sale below says where it stands; leaving the bar puts
   it back on day 14. When it first comes into view the bar fills from day 1 to day 14, 45ms apart. */
import { useRef, useState, type CSSProperties, type FocusEvent, type ReactNode } from 'react';
import { Reveal } from '@/components/ui/Reveal';
import { cx } from '@/lib/cx';
import { useRovingFocus } from '@/lib/hooks/useFocus';
import { useInViewOnce } from '@/lib/hooks/useInView';
import { useReducedMotion } from '@/lib/hooks/useMedia';
import { saleTone } from '@/lib/tones';

const DAYS = Array.from({ length: 14 }, (_v, k) => k + 1);

export function FourteenDayLine({
  product,
  amount,
  commissionLabel,
  commissionNote,
  commission,
}: {
  product: string;
  amount: ReactNode;
  commissionLabel: string;
  commissionNote: string;
  commission: ReactNode;
}) {
  const reduced = useReducedMotion();
  const figure = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const inView = useInViewOnce(figure);
  const [day, setDay] = useState(14);
  const [scrubbed, setScrubbed] = useState(false);
  const roving = useRovingFocus(14);
  const final = day === 14;
  const scrub = (n: number) => {
    setScrubbed(true);
    setDay(n);
  };
  const leave = () => {
    if (!bar.current?.contains(document.activeElement)) setDay(14);
  };
  const blur = (e: FocusEvent<HTMLDivElement>) => {
    if (!bar.current?.contains(e.relatedTarget as Node | null)) setDay(14);
  };
  /* the in-view sweep staggers the days; once scrubbed, they answer at once */
  const timing = (k: number): CSSProperties =>
    scrubbed
      ? { transitionDelay: '0s', transitionDuration: '.15s' }
      : reduced
        ? {}
        : { transitionDelay: (k * 0.045).toFixed(3) + 's' };
  return (
    <section className="o-homeLine u-onLight" aria-labelledby="line-title">
      <div className="u-container">
        <Reveal as="h2" className="o-homeLine__text" id="line-title">
          Attribution data uses a 14 day window, so sales figures keep updating for two weeks after each click
        </Reveal>
        <div
          ref={figure}
          className={cx('o-homeLine__figure', final && 'is-final', scrubbed && 'is-scrub', inView && 'is-inview')}
        >
          <div
            ref={bar}
            className="o-homeLine__bar"
            role="group"
            aria-label="A 14 day window: settling from the click on day 1 to day 14, then final"
            aria-describedby="line-hint"
            onMouseLeave={leave}
            onBlur={blur}
          >
            {DAYS.map((n, k) => (
              <button
                key={n}
                {...roving.itemProps(k)}
                className={cx('m-window14__day', n > day && 'is-ahead', n === day && 'is-current')}
                type="button"
                style={{ ...saleTone(n), ...timing(k) }}
                aria-label={'Day ' + n + ' of 14'}
                onMouseEnter={() => scrub(n)}
                onFocus={() => scrub(n)}
                onClick={() => scrub(n)}
              />
            ))}
          </div>
          <span className="a-status -final o-homeLine__final" aria-hidden="true">
            Final
          </span>
          <p className="o-homeLine__caps" aria-hidden="true">
            <span>Day 1, the click</span>
            <span>Settling</span>
            <span>Day 14</span>
          </p>
          <p className="o-homeLine__hint u-note">Point at or tap a day to see where this sale stands.</p>
          <p className="sr-only" id="line-hint">
            Use the arrow keys to move through the 14 days. The sale below updates as you go.
          </p>
        </div>
        <div className="o-homeLine__sale" aria-live="polite">
          <p className="o-homeLine__row">
            <span>{product}</span>
            <span className={cx('a-amount', !final && '-settling')}>{amount}</span>
            <span className={'a-status ' + (final ? '-final' : '-settling')}>{final ? 'Final' : 'Settling'}</span>
          </p>
          <p className="o-homeLine__row">
            <span>
              {commissionLabel}
              <small>{commissionNote}</small>
            </span>
            <span className={cx('a-amount', !final && '-settling')}>{commission}</span>
            <span className="o-homeLine__day">{'Day ' + day + ' of 14'}</span>
          </p>
        </div>
      </div>
    </section>
  );
}
