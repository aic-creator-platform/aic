'use client';
/* AIC Creator Platform: a modal on the native <dialog> (dialogs, the row side sheets, the Copy a link sheet).

   Controlled: the owner keeps `open` in state and hears every way it closes (Esc, a click on the backdrop, a close
   button, the owner itself) through onClose. While open, Tab and Shift+Tab wrap inside it; when it closes, focus
   goes back to the button that opened it. A dialog opened from inside another (Create campaign, then Invite
   creators) returns focus to the first one's opener, as there is nowhere else to go back to. */
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  type ComponentPropsWithoutRef,
  type ReactNode,
  type RefObject,
} from 'react';
import { focusablesIn, useTabCycle } from '@/lib/hooks/useFocus';
import { useScrollLock } from '@/lib/hooks/useScrollLock';

const FIELD = '[autofocus], input:not([type="hidden"]):not([readonly]), select, textarea';

/** the last opener outside any dialog: where focus returns when a chained dialog closes */
let outsideOpener: HTMLElement | null = null;

const CloseContext = createContext<() => void>(() => {});

export type DialogProps = Omit<ComponentPropsWithoutRef<'dialog'>, 'open'> & {
  open: boolean;
  onClose: () => void;
  /** what gets focus on open: the first field (dialogs), the element `focusRef` holds (sheets: their close
      button), or the browser's own choice */
  initialFocus?: 'field' | 'ref' | 'native';
  focusRef?: RefObject<HTMLElement | null>;
  /** stop the page scrolling behind it (the sheets) */
  lockScroll?: boolean;
  /** where focus goes on close instead of the opener (applications: the row after a decision) */
  returnFocus?: () => HTMLElement | null;
  children: ReactNode;
};

export function Dialog({
  open,
  onClose,
  initialFocus = 'field',
  focusRef,
  lockScroll = false,
  returnFocus,
  children,
  ...rest
}: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(onClose);
  const returnRef = useRef(returnFocus);
  useEffect(() => {
    onCloseRef.current = onClose;
    returnRef.current = returnFocus;
  });

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      const active = document.activeElement as HTMLElement | null;
      opener.current = active && active.closest('dialog') ? outsideOpener : active;
      if (opener.current) outsideOpener = opener.current;
      d.showModal();
      const target =
        initialFocus === 'field'
          ? d.querySelector<HTMLElement>(FIELD)
          : initialFocus === 'ref'
            ? (focusRef?.current ?? null)
            : null;
      target?.focus();
    } else if (!open && d.open) {
      d.close();
    }
  }, [open, initialFocus, focusRef]);

  /* the dialog leaves the page closed */
  useEffect(() => {
    const d = ref.current;
    return () => {
      if (d?.open) d.close();
    };
  }, []);

  useScrollLock(open && lockScroll);
  useTabCycle(open, () => focusablesIn(ref.current));

  return (
    <dialog
      ref={ref}
      {...rest}
      onClose={() => {
        const back = returnRef.current?.() ?? opener.current;
        if (open) onCloseRef.current();
        if (back && back.isConnected) back.focus();
      }}
      onCancel={(e) => {
        /* Esc: close through the owner, so its state and the dialog agree */
        e.preventDefault();
        onCloseRef.current();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onCloseRef.current();
      }}
    >
      <CloseContext.Provider value={onClose}>{children}</CloseContext.Provider>
    </dialog>
  );
}

/** a button inside a Dialog that closes it */
export function DialogClose({ children, ...rest }: ComponentPropsWithoutRef<'button'>) {
  const close = useContext(CloseContext);
  return (
    <button type="button" {...rest} onClick={close}>
      {children}
    </button>
  );
}

/** the close (×) button every dialog head carries */
export function DialogX({ className = 'a-iconButton', ...rest }: ComponentPropsWithoutRef<'button'>) {
  return (
    <DialogClose className={className} aria-label="Close" {...rest}>
      <svg className="a-svg -lg" aria-hidden="true">
        <use href="#i-close" />
      </svg>
    </DialogClose>
  );
}

/** the native modal as a side sheet: page scroll locked, focus on its close button */
export function SideSheet(props: Omit<DialogProps, 'initialFocus' | 'lockScroll'>) {
  return <Dialog {...props} initialFocus="ref" lockScroll />;
}
