'use client';
/* AIC Creator Platform: a value that changes behind a short fade (the Final / Settling / Projected figures).
   `value` answers at once (the pressed option); `shown` keeps the old value for the 180ms the figure fades out,
   while `swapping` is true, then follows. With reduced motion both change together. */
import { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from './useMedia';

export const SWAP_MS = 180;

export function useViewSwap<T>(initial: T): { value: T; shown: T; swapping: boolean; set: (v: T) => void } {
  const [value, setValue] = useState(initial);
  const [held, setHeld] = useState<{ v: T } | null>(null);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const set = (v: T) => {
    if (v === value) return;
    if (!prefersReducedMotion()) {
      setHeld((h) => h ?? { v: value });
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setHeld(null), SWAP_MS);
    }
    setValue(v);
  };
  return { value, shown: held ? held.v : value, swapping: held !== null, set };
}
