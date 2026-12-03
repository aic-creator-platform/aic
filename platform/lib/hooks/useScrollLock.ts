'use client';
/* AIC Creator Platform: stop the page behind a sheet, drawer or phone panel from scrolling.
   <html> belongs to the root layout, not to the component that opens the sheet, so this is the one place the app
   sets a style on it. Locks are counted, so two overlapping sheets release the page only when both have closed. */
import { useEffect } from 'react';

let locks = 0;

export function useScrollLock(active: boolean): void {
  useEffect(() => {
    if (!active) return;
    locks += 1;
    document.documentElement.style.overflow = 'hidden';
    return () => {
      locks -= 1;
      if (locks === 0) document.documentElement.style.overflow = '';
    };
  }, [active]);
}
