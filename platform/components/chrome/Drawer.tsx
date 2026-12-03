'use client';
/* AIC Creator Platform: the app sidebar as a drawer under 1025 (Mercury), with a scrim. Esc, the close button and
   the scrim close it, and focus goes back to the menu button; while it is open, Tab stays inside it. */
import { useEffect, useRef, type ReactNode } from 'react';
import { useDrawer } from '@/components/providers/ChromeProvider';
import { cx } from '@/lib/cx';
import { focusablesIn, useEscape, useTabCycle } from '@/lib/hooks/useFocus';
import { useScrollLock } from '@/lib/hooks/useScrollLock';

const WIDE = 1025;

export function DrawerOpen() {
  const { open, openDrawer } = useDrawer();
  return (
    <button
      className="a-iconButton o-appTop__menu"
      type="button"
      aria-controls="app-nav"
      aria-expanded={open ? 'true' : 'false'}
      aria-label="Open navigation"
      onClick={(e) => openDrawer(e.currentTarget)}
    >
      <svg className="a-svg -lg" aria-hidden="true">
        <use href="#i-menu" />
      </svg>
    </button>
  );
}

export function DrawerAside({ label, children }: { label: string; children: ReactNode }) {
  const { open, closeDrawer } = useDrawer();
  const ref = useRef<HTMLElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  useScrollLock(open);
  useEscape(open, closeDrawer);
  useTabCycle(open, () => focusablesIn(ref.current, 'a, button'), true);
  useEffect(() => {
    if (open) closeRef.current?.focus();
  }, [open]);
  useEffect(() => {
    if (!open) return;
    let w = window.innerWidth;
    const onResize = () => {
      if (window.innerWidth === w) return;
      w = window.innerWidth;
      if (w >= WIDE) closeDrawer();
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [open, closeDrawer]);
  return (
    <aside ref={ref} className={cx('u-onNavy o-appSide', open && 'is-open')} id="app-nav" aria-label={label}>
      <button
        ref={closeRef}
        className="a-iconButton o-appSide__close"
        type="button"
        aria-label="Close navigation"
        onClick={closeDrawer}
      >
        <svg className="a-svg" aria-hidden="true">
          <use href="#i-close" />
        </svg>
      </button>
      {children}
    </aside>
  );
}

/** shown while the drawer is open and for its 300ms slide out; it fades in a frame after it appears */
export function DrawerScrim() {
  const { scrim, closeDrawer } = useDrawer();
  return <div className={cx('m-scrim', scrim.on && 'is-on')} hidden={!scrim.shown} onClick={closeDrawer} />;
}
