'use client';
/* AIC Creator Platform: the 14-day thread across the hero panel (2b note 2), played once when it is in view, and
   never before the load sequence has set the windows down (about 1.3s). Day 1 lands with the link's Copied flip,
   days 2 and 3 with the purchase, then the window runs out to Locked. */
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { cx } from '@/lib/cx';
import { useReducedMotion } from '@/lib/hooks/useMedia';
import { saleTone } from '@/lib/tones';

const LOADED_AT = Date.now();
const SETTLE_MS = 1300;
const DAYS = Array.from({ length: 14 }, (_v, k) => k + 1);
const MARKS: [string, number, string, string][] = [
  ['-d1', 0.1, 'Day 1,', ' link tapped'],
  ['-d3', 0.75, 'Day 3,', ' purchase attributed'],
  ['-d14', 1.6, 'Day 14,', ' final'],
];

const dayDelay = (n: number) => (n === 1 ? 0 : n <= 3 ? 0.35 + n * 0.1 : 1 + (n - 4) * 0.05);

export function HeroThread() {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const [played, setPlayed] = useState(false);
  const noIO = typeof window !== 'undefined' && !('IntersectionObserver' in window);
  useEffect(() => {
    const el = ref.current;
    if (!el || played || reduced || noIO) return;
    let t = 0;
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries[0].isIntersecting) return;
        io.disconnect();
        t = window.setTimeout(() => setPlayed(true), Math.max(0, SETTLE_MS - (Date.now() - LOADED_AT)));
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      window.clearTimeout(t);
    };
  }, [played, reduced, noIO]);
  const run = played || reduced || noIO;
  /* the staggered delays only matter for the motion; with reduced motion the thread is simply set down */
  const delay = (s: number): CSSProperties | undefined =>
    played && !reduced ? { transitionDelay: s + 's' } : undefined;
  return (
    <div ref={ref} className={cx('m-heroWin u-onLight m-heroThread', run && 'is-run')}>
      <div className="m-heroThread__track">
        <div className="m-window14__bar">
          {DAYS.map((n) => (
            <span
              key={n}
              className={cx('m-window14__day', (n === 1 || n === 3 || n === 14) && '-mark')}
              style={{
                ...saleTone(n),
                ...(played && !reduced ? { transitionDelay: dayDelay(n).toFixed(2) + 's' } : {}),
              }}
            />
          ))}
        </div>
        <ol className="m-heroThread__marks">
          {MARKS.map(([cls, s, b, rest]) => (
            <li key={cls} className={'m-heroThread__mark ' + cls} style={delay(s)}>
              <span>
                <b>{b}</b>
                {rest}
              </span>
            </li>
          ))}
        </ol>
      </div>
      <span className="a-status -locked m-heroThread__lock" style={delay(1.85)}>
        <svg className="a-svg">
          <use href="#i-lock" />
        </svg>
        Locked
      </span>
    </div>
  );
}
