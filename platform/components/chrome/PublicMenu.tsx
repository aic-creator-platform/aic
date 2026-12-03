'use client';
/* AIC Creator Platform: the public header's 390 menu, a full-screen sheet under the header. Esc closes it and
   focus goes back to the button; Tab stays between the button and the sheet; a link closes it as it goes. */
import { createContext, useContext, useEffect, useMemo, useState, type MouseEvent, type ReactNode } from 'react';
import { focusablesIn, useEscape, useTabCycle } from '@/lib/hooks/useFocus';
import { useScrollLock } from '@/lib/hooks/useScrollLock';

const WIDE = 1025;

type Ctx = {
  open: boolean;
  setOpen: (open: boolean) => void;
  /** the button and the sheet register themselves (focus and the Tab cycle need them) */
  setButton: (el: HTMLButtonElement | null) => void;
  setSheet: (el: HTMLDivElement | null) => void;
};
const MenuContext = createContext<Ctx | null>(null);

function useMenu(): Ctx {
  const c = useContext(MenuContext);
  if (!c) throw new Error('the menu parts go inside <PublicMenu>');
  return c;
}

export function PublicMenu({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  /* the button and the sheet register themselves (callback refs into state): focus and the Tab cycle use them */
  const [button, setButton] = useState<HTMLButtonElement | null>(null);
  const [sheet, setSheet] = useState<HTMLDivElement | null>(null);
  useScrollLock(open);
  useEscape(open, () => {
    setOpen(false);
    button?.focus();
  });
  useTabCycle(open, () => (button ? ([button] as HTMLElement[]) : []).concat(focusablesIn(sheet, 'a, button')));
  useEffect(() => {
    if (open) focusablesIn(sheet, 'a')[0]?.focus();
  }, [open, sheet]);
  useEffect(() => {
    if (!open) return;
    let w = window.innerWidth;
    const onResize = () => {
      if (window.innerWidth === w) return;
      w = window.innerWidth;
      if (w >= WIDE) setOpen(false);
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [open]);
  const value = useMemo<Ctx>(() => ({ open, setOpen, setButton, setSheet }), [open]);
  return <MenuContext.Provider value={value}>{children}</MenuContext.Provider>;
}

export function MenuButton({ children }: { children: ReactNode }) {
  const { open, setOpen, setButton } = useMenu();
  return (
    <button
      ref={setButton}
      className="o-siteHeader__menuBtn"
      type="button"
      aria-expanded={open ? 'true' : 'false'}
      aria-controls="site-menu"
      aria-label={open ? 'Close menu' : 'Open menu'}
      onClick={() => setOpen(!open)}
    >
      {children}
    </button>
  );
}

export function MenuSheet({ children }: { children: ReactNode }) {
  const { open, setOpen, setSheet } = useMenu();
  const onClick = (e: MouseEvent<HTMLDivElement>) => {
    if ((e.target as Element).closest('a')) setOpen(false);
  };
  return (
    <div ref={setSheet} className="m-menuSheet u-onNavy" id="site-menu" hidden={!open} onClick={onClick}>
      {children}
    </div>
  );
}
