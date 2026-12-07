'use client';
/* AIC Creator Platform: the one toast ("Saved", "Your CSV is downloading.", "Sync failed").

   A message shows for 2.4s, fades, and the region empties 300ms later. Each new message cancels every timer of
   the one before it, so an earlier fade can never empty a newer message (the stage 12 toast race, fixed by design).
   The region is placed by each layout (<ToastRegion />); useToast() works anywhere under the provider. */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { DeniedToast } from '@/components/session/DeniedToast';
import { cx } from '@/lib/cx';

const SHOWN_MS = 2400;
/* a failure stays up longer, so there's time to read why */
const ERROR_MS = 5200;
const FADE_MS = 300;

/** the event submit() (lib/actions) fires when a server action answers with an error, so every form shows it */
export const ACTION_ERROR_EVENT = 'aic:action-error';

type ToastState = { text: string; on: boolean };
const ToastStateContext = createContext<ToastState>({ text: '', on: false });
const ToastContext = createContext<(message: string) => void>(() => {});

export function ToastProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<ToastState>({ text: '', on: false });
  const timers = useRef({ frame: 0, hide: 0, clear: 0 });

  const cancel = useCallback(() => {
    const t = timers.current;
    window.cancelAnimationFrame(t.frame);
    window.clearTimeout(t.hide);
    window.clearTimeout(t.clear);
  }, []);

  const toast = useCallback(
    (message: string, shownMs: number = SHOWN_MS) => {
      cancel();
      const t = timers.current;
      /* the text first, then is-on a frame later, so the pill fades in from its resting place */
      setState((s) => ({ text: message, on: s.on && s.text !== '' }));
      t.frame = window.requestAnimationFrame(() => setState({ text: message, on: true }));
      t.hide = window.setTimeout(() => {
        setState({ text: message, on: false });
        t.clear = window.setTimeout(() => setState({ text: '', on: false }), FADE_MS);
      }, shownMs);
    },
    [cancel],
  );

  useEffect(() => cancel, [cancel]);

  useEffect(() => {
    const onError = (e: Event) => {
      const message = (e as CustomEvent<string>).detail;
      if (message) toast(message, ERROR_MS);
    };
    window.addEventListener(ACTION_ERROR_EVENT, onError);
    return () => window.removeEventListener(ACTION_ERROR_EVENT, onError);
  }, [toast]);

  return (
    <ToastContext.Provider value={toast}>
      <ToastStateContext.Provider value={state}>{children}</ToastStateContext.Provider>
    </ToastContext.Provider>
  );
}

/** show one short confirmation */
export function useToast(): (message: string) => void {
  return useContext(ToastContext);
}

/** the live region the toast appears in; `app` offsets it past the sidebar. In the role areas it also says why
    proxy.ts sent someone back to their home (?denied=1, components/session/DeniedToast.tsx). */
export function ToastRegion({ app = false }: { app?: boolean }) {
  const { text, on } = useContext(ToastStateContext);
  return useMemo(
    () => (
      <>
        <div className={cx('m-toast', app && '-app', on && 'is-on')} role="status" aria-live="polite">
          {text}
        </div>
        {app && <DeniedToast />}
      </>
    ),
    [app, on, text],
  );
}
