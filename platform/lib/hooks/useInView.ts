'use client';
/* AIC Creator Platform: whether an element has come into view, once (the Home reveals). With reduced motion, or
   without IntersectionObserver, everything counts as in view straight away. */
import { useEffect, useState, type RefObject } from 'react';
import { useReducedMotion } from './useMedia';

export function useInViewOnce(
  ref: RefObject<Element | null>,
  opts: IntersectionObserverInit = { rootMargin: '0px 0px -12% 0px', threshold: 0.12 },
): boolean {
  const reduced = useReducedMotion();
  const [seen, setSeen] = useState(false);
  const noIO = typeof window !== 'undefined' && !('IntersectionObserver' in window);
  useEffect(() => {
    const el = ref.current;
    if (!el || seen || reduced || noIO) return;
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        setSeen(true);
        io.disconnect();
      }
    }, opts);
    io.observe(el);
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the observer's options are fixed for an element
  }, [ref, seen, reduced, noIO]);
  return seen || reduced || noIO;
}
