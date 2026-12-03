'use client';
/* AIC Creator Platform: the admin's brand switcher (the sidebar's workspace row). Esc or a click outside closes
   it; the arrow keys move between its links. */
import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { focusablesIn, useEscape } from '@/lib/hooks/useFocus';

export function Switcher({ button, children }: { button: ReactNode; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  useEscape(open, () => {
    setOpen(false);
    btn.current?.focus();
  });
  useEffect(() => {
    if (!open) return;
    focusablesIn(menu.current, 'a')[0]?.focus();
    const onPointer = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!menu.current?.contains(t) && !btn.current?.contains(t)) setOpen(false);
    };
    document.addEventListener('pointerdown', onPointer);
    return () => document.removeEventListener('pointerdown', onPointer);
  }, [open]);
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const items = focusablesIn(menu.current, 'a');
    const k = items.indexOf(document.activeElement as HTMLElement);
    if (k < 0 || (e.key !== 'ArrowDown' && e.key !== 'ArrowUp')) return;
    e.preventDefault();
    items[Math.max(0, Math.min(items.length - 1, k + (e.key === 'ArrowDown' ? 1 : -1)))].focus();
  };
  return (
    <div className="m-switch">
      <button
        ref={btn}
        className="m-workspace m-switch__btn"
        type="button"
        aria-expanded={open ? 'true' : 'false'}
        aria-controls="brand-switch"
        onClick={() => setOpen(!open)}
      >
        {button}
      </button>
      <div
        ref={menu}
        className="m-switch__menu u-onLight"
        id="brand-switch"
        hidden={!open}
        onKeyDown={onKeyDown}
        onBlur={(e) => {
          const to = e.relatedTarget as Node | null;
          if (to && !menu.current?.contains(to) && to !== btn.current) setOpen(false);
        }}
      >
        {children}
      </div>
    </div>
  );
}
