'use client';
/* AIC Creator Platform: the Home load sequence runs once, then everything rests. The head script (app/layout.tsx)
   sets is-loading on <html> before first paint, only on Home and only with motion allowed; this lifts it once the
   fonts are in (or after 900ms), two frames later. <html> belongs to the root layout, so the class is taken off
   it directly. */
import { useEffect } from 'react';

export function HomeLoad() {
  useEffect(() => {
    const root = document.documentElement;
    if (!root.classList.contains('is-loading')) return;
    let fired = false;
    let frame = 0;
    const go = () => {
      if (fired) return;
      fired = true;
      frame = window.requestAnimationFrame(() => {
        frame = window.requestAnimationFrame(() => root.classList.remove('is-loading'));
      });
    };
    document.fonts?.ready.then(go, go);
    const t = window.setTimeout(go, 900);
    return () => {
      window.clearTimeout(t);
      window.cancelAnimationFrame(frame);
    };
  }, []);
  return null;
}
