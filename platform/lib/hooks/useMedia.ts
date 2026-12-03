'use client';
/* AIC Creator Platform: media queries and element sizes as React state. */
import { useEffect, useState, useSyncExternalStore, type RefObject } from 'react';

function mediaStore(query: string) {
  return {
    subscribe(fn: () => void) {
      const mq = window.matchMedia(query);
      mq.addEventListener('change', fn);
      return () => mq.removeEventListener('change', fn);
    },
    get: () => window.matchMedia(query).matches,
  };
}

const reduced = mediaStore('(prefers-reduced-motion: reduce)');

/** true when the visitor asks for less motion (false on the server, as the prerendered HTML assumes) */
export function useReducedMotion(): boolean {
  return useSyncExternalStore(reduced.subscribe, reduced.get, () => false);
}

/** read once, outside render (an event handler or an effect deciding whether to animate) */
export function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export type Size = { width: number; height: number };

/** an element's client size, kept current with a ResizeObserver; 0 x 0 until it is measured */
export function useElementSize<T extends Element>(ref: RefObject<T | null>): Size {
  const [size, setSize] = useState<Size>({ width: 0, height: 0 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      const width = el.clientWidth || el.getBoundingClientRect().width;
      const height = el.clientHeight || el.getBoundingClientRect().height;
      setSize((s) => (s.width === width && s.height === height ? s : { width, height }));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return size;
}

/** the window's width, updated on resize (height-only changes, such as a phone's URL bar, are ignored) */
export function useWindowWidth(): number {
  return useSyncExternalStore(
    (fn) => {
      window.addEventListener('resize', fn);
      return () => window.removeEventListener('resize', fn);
    },
    () => window.innerWidth,
    () => 0,
  );
}

/** true once on the client when motion is allowed. Unlike useReducedMotion, the server (and hydration) says false:
    motion-only extras (the marquee's copies, its pause button) appear only after hydration, as they always have. */
export function useMotionAllowed(): boolean {
  return useSyncExternalStore(
    reduced.subscribe,
    () => !reduced.get(),
    () => false,
  );
}
