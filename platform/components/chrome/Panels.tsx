'use client';
/* AIC Creator Platform: the top bar and its panels (checkpoint 2c note 6): search, notifications, account and the
   date range. One panel at a time (ChromeProvider). A panel closes on Esc, its close button, a click outside, or
   focus leaving it; Esc and the close button send focus back to the button that opened it. Phones get a sheet
   over a scrim; wider screens a popover. */
import { useEffect, useRef, type ComponentPropsWithoutRef, type ReactNode } from 'react';
import { usePanels } from '@/components/providers/ChromeProvider';
import { cx } from '@/lib/cx';
import { focusablesIn } from '@/lib/hooks/useFocus';
import { useWindowWidth } from '@/lib/hooks/useMedia';
import { useScrollLock } from '@/lib/hooks/useScrollLock';

const PHONE = 641;

/** the sticky top bar; while a panel is open it lifts over the scrim and the tab bar (has-panel) */
export function AppTop({ children }: { children: ReactNode }) {
  const { panel } = usePanels();
  return <header className={cx('o-appTop u-onNavy', panel !== null && 'has-panel')}>{children}</header>;
}

/** a button that opens (or closes) a panel; every button for the same panel follows its aria-expanded */
export function PanelTrigger({
  panel: id,
  children,
  ...rest
}: Omit<ComponentPropsWithoutRef<'button'>, 'onClick'> & { panel: string }) {
  const { panel, openPanel, registerTrigger } = usePanels();
  const ref = useRef<HTMLButtonElement>(null);
  useEffect(() => registerTrigger(id, ref.current), [id, registerTrigger]);
  return (
    <button
      ref={ref}
      type="button"
      {...rest}
      aria-expanded={panel === id ? 'true' : 'false'}
      aria-controls={id}
      onClick={(e) => openPanel(id, e.currentTarget)}
    >
      {children}
    </button>
  );
}

export function Panel({
  id,
  title,
  className,
  children,
}: {
  id: string;
  title: string;
  className: string;
  children: ReactNode;
}) {
  const { panel, closePanel, isTrigger, panelOpener } = usePanels();
  const open = panel === id;
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!open || !el) return;
    /* the field, or the pressed option, or the first link or button that is not Close */
    const first =
      el.querySelector<HTMLElement>('input, [aria-pressed="true"]') ??
      focusablesIn(el).find((x) => !x.classList.contains('m-panel__close'));
    first?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.preventDefault();
      closePanel(true);
    };
    const onPointer = (e: PointerEvent) => {
      const t = e.target as Node;
      if (el.contains(t) || isTrigger(id, t)) return;
      closePanel(false);
    };
    const onFocus = (e: FocusEvent) => {
      const t = e.target as Node;
      if (el.contains(t) || t === panelOpener()) return;
      closePanel(false);
    };
    let w = window.innerWidth;
    const onResize = () => {
      if (window.innerWidth === w) return;
      w = window.innerWidth;
      closePanel(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('focusin', onFocus);
    window.addEventListener('resize', onResize);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('focusin', onFocus);
      window.removeEventListener('resize', onResize);
    };
  }, [open, id, closePanel, isTrigger, panelOpener]);

  return (
    <div
      ref={ref}
      className={cx('m-panel u-onLight', className)}
      id={id}
      role="dialog"
      aria-label={title}
      hidden={!open}
    >
      <div className="m-panel__head">
        <p className="m-panel__title" aria-hidden="true">
          {title}
        </p>
        <button
          className="a-iconButton m-panel__close"
          type="button"
          aria-label="Close"
          onClick={() => closePanel(true)}
        >
          <svg className="a-svg -lg" aria-hidden="true">
            <use href="#i-close" />
          </svg>
        </button>
      </div>
      {children}
    </div>
  );
}

/** under a phone panel: dims the page, and a tap on it closes the panel */
export function PanelScrim() {
  const { panel, closePanel } = usePanels();
  const phone = useWindowWidth() < PHONE;
  const on = panel !== null && phone;
  useScrollLock(on);
  return <div className="m-panelScrim" hidden={!on} onClick={() => closePanel(true)} />;
}
