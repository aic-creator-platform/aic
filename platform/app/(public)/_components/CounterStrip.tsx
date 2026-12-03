'use client';
/* AIC Creator Platform: the counter strip, fixed on the first screen, docks into its slot under the hero panel. */
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { cx } from '@/lib/cx';

export function CounterStrip({ children }: { children: ReactNode }) {
  const slot = useRef<HTMLDivElement>(null);
  const [docked, setDocked] = useState(false);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const s = slot.current;
      if (s) setDocked(s.getBoundingClientRect().top <= window.innerHeight - s.offsetHeight);
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);
  return (
    <div ref={slot} className="o-counterStrip__slot">
      <div className={cx('o-counterStrip', docked && 'is-docked')}>{children}</div>
    </div>
  );
}
