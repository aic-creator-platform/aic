'use client';
/* AIC Creator Platform: keyboard focus patterns shared by the widgets. */
import { useCallback, useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react';

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** the focusable elements inside a container that are on screen, in document order */
export function focusablesIn(el: Element | null, selector = FOCUSABLE): HTMLElement[] {
  if (!el) return [];
  return Array.from(el.querySelectorAll<HTMLElement>(selector)).filter((x) => x.getClientRects().length > 0);
}

/** where an arrow, Home or End key moves an index; null for any other key */
export function stepFor(
  key: string,
  at: number,
  count: number,
  opts: { wrap?: boolean; vertical?: boolean } = {},
): number | null {
  const next = opts.vertical ? 'ArrowDown' : 'ArrowRight';
  const prev = opts.vertical ? 'ArrowUp' : 'ArrowLeft';
  let to = key === next ? at + 1 : key === prev ? at - 1 : key === 'Home' ? 0 : key === 'End' ? count - 1 : null;
  if (to === null) return null;
  if (opts.wrap) to = (to + count) % count;
  return Math.max(0, Math.min(count - 1, to));
}

/** One tab stop for a row of items; the arrow keys, Home and End move focus between them (window bars, tabs).
    `itemProps(i)` goes on each item. `active` is the item that holds the tab stop. */
export function useRovingFocus(count: number, opts: { initial?: number; wrap?: boolean; vertical?: boolean } = {}) {
  const { initial = count - 1, wrap = false, vertical = false } = opts;
  const [stop, setStop] = useState(initial);
  const items = useRef<(HTMLElement | null)[]>([]);
  const active = Math.max(0, Math.min(count - 1, stop));
  const move = useCallback(
    (e: ReactKeyboardEvent, i: number) => {
      const to = stepFor(e.key, i, count, { wrap, vertical });
      if (to === null) return;
      e.preventDefault();
      setStop(to);
      items.current[to]?.focus();
    },
    [count, wrap, vertical],
  );
  const itemProps = (i: number) => ({
    ref: (el: HTMLElement | null) => {
      items.current[i] = el;
    },
    tabIndex: i === active ? 0 : -1,
    onKeyDown: (e: ReactKeyboardEvent) => move(e, i),
  });
  return { active, setActive: setStop, itemProps, focusItem: (i: number) => items.current[i]?.focus() };
}

/** While `active`, Tab and Shift+Tab wrap around the focusables `items()` returns (the drawer, the 390 menu, a
    modal dialog), so focus cannot leave for the page behind. `pullIn` also brings a stray focus back to the first. */
export function useTabCycle(active: boolean, items: () => HTMLElement[], pullIn = false): void {
  const itemsRef = useRef(items);
  useEffect(() => {
    itemsRef.current = items;
  });
  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return;
      const list = itemsRef.current();
      if (!list.length) return;
      const first = list[0];
      const last = list[list.length - 1];
      const at = document.activeElement as HTMLElement | null;
      if (e.shiftKey && at === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && at === last) {
        e.preventDefault();
        first.focus();
      } else if (pullIn && (!at || list.indexOf(at) < 0)) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [active, pullIn]);
}

/** Calls `fn` on Escape while `active` (document level, so it works wherever focus is). */
export function useEscape(active: boolean, fn: () => void): void {
  const fnRef = useRef(fn);
  useEffect(() => {
    fnRef.current = fn;
  });
  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') fnRef.current();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [active]);
}
