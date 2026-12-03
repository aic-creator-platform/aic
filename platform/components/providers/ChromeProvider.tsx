'use client';
/* AIC Creator Platform: what the app chrome (a layout) and the screen (a page) share.

   - panels: which top bar panel is open (search, notifications, account, date range) and the button that opened
     it, so focus can go back there. A screen's own button (the brand overview's range) opens the same panel.
   - drawer: the sidebar as a drawer under 1025.
   - notifications: whether Mark all as read has been pressed (the bell and the panel both follow it).
   - sync: a Retry now under way on the screen; the top bar's sync slot says Syncing meanwhile.
   One provider per role layout; each concern has its own hook below. */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useToast } from '@/components/providers/ToastProvider';
import { prefersReducedMotion } from '@/lib/hooks/useMedia';

const RETRY_MS = 2400;

type Chrome = {
  panel: string | null;
  openPanel: (id: string, opener: HTMLElement | null) => void;
  closePanel: (returnFocus: boolean) => void;
  panelOpener: () => HTMLElement | null;
  registerTrigger: (id: string, el: HTMLElement | null) => () => void;
  isTrigger: (id: string, node: Node | null) => boolean;
  drawerOpen: boolean;
  scrim: { shown: boolean; on: boolean };
  openDrawer: (from: HTMLElement | null) => void;
  closeDrawer: () => void;
  notesRead: boolean;
  markNotesRead: () => void;
  syncing: boolean;
  retrySync: () => void;
};

const ChromeContext = createContext<Chrome | null>(null);

export function ChromeProvider({ children }: { children: ReactNode }) {
  const toast = useToast();
  const [panel, setPanelState] = useState<string | null>(null);
  const panelNow = useRef<string | null>(null);
  const opener = useRef<HTMLElement | null>(null);
  const triggers = useRef(new Map<string, Set<HTMLElement>>());
  const [drawerOpen, setDrawerOpen] = useState(false);
  const drawerOpener = useRef<HTMLElement | null>(null);
  const [notesRead, setNotesRead] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const syncTimer = useRef(0);
  useEffect(() => () => window.clearTimeout(syncTimer.current), []);

  const setPanel = useCallback((id: string | null) => {
    panelNow.current = id;
    setPanelState(id);
  }, []);

  const closePanel = useCallback(
    (returnFocus: boolean) => {
      if (panelNow.current === null) return;
      const o = opener.current;
      opener.current = null;
      setPanel(null);
      if (returnFocus && o) o.focus();
    },
    [setPanel],
  );

  /** one panel at a time: opening another closes the first; the open panel's own button closes it */
  const openPanel = useCallback(
    (id: string, from: HTMLElement | null) => {
      if (panelNow.current === id) {
        closePanel(true);
        return;
      }
      opener.current = from;
      setPanel(id);
    },
    [closePanel, setPanel],
  );

  const registerTrigger = useCallback((id: string, el: HTMLElement | null) => {
    if (!el) return () => {};
    const set = triggers.current.get(id) ?? new Set<HTMLElement>();
    set.add(el);
    triggers.current.set(id, set);
    return () => {
      set.delete(el);
    };
  }, []);

  const isTrigger = useCallback((id: string, node: Node | null) => {
    const set = triggers.current.get(id);
    if (!set || !node) return false;
    for (const el of set) if (el.contains(node)) return true;
    return false;
  }, []);

  /* the drawer's scrim appears with it and fades in a frame later; on close it fades out and leaves after 300ms */
  const [scrim, setScrim] = useState({ shown: false, on: false });
  const scrimTimers = useRef({ frame: 0, hide: 0 });
  useEffect(() => {
    const t = scrimTimers.current;
    return () => {
      window.cancelAnimationFrame(t.frame);
      window.clearTimeout(t.hide);
    };
  }, []);
  const openDrawer = useCallback((from: HTMLElement | null) => {
    const t = scrimTimers.current;
    drawerOpener.current = from;
    setDrawerOpen(true);
    window.clearTimeout(t.hide);
    setScrim({ shown: true, on: false });
    t.frame = window.requestAnimationFrame(() => setScrim({ shown: true, on: true }));
  }, []);
  /* every way the drawer closes sends focus back to the menu button */
  const closeDrawer = useCallback(() => {
    const t = scrimTimers.current;
    setDrawerOpen(false);
    window.cancelAnimationFrame(t.frame);
    setScrim((s) => ({ shown: s.shown, on: false }));
    t.hide = window.setTimeout(() => setScrim({ shown: false, on: false }), prefersReducedMotion() ? 0 : 300);
    drawerOpener.current?.focus();
  }, []);

  const retrySync = useCallback(() => {
    /* this front end has no Amazon connection, so the attempt ends where it started: the last good sync stands */
    setSyncing(true);
    toast('Syncing');
    window.clearTimeout(syncTimer.current);
    syncTimer.current = window.setTimeout(() => {
      setSyncing(false);
      toast('Sync failed');
    }, RETRY_MS);
  }, [toast]);

  const value = useMemo<Chrome>(
    () => ({
      panel,
      openPanel,
      closePanel,
      panelOpener: () => opener.current,
      registerTrigger,
      isTrigger,
      drawerOpen,
      scrim,
      openDrawer,
      closeDrawer,
      notesRead,
      markNotesRead: () => setNotesRead(true),
      syncing,
      retrySync,
    }),
    [
      panel,
      openPanel,
      closePanel,
      registerTrigger,
      isTrigger,
      drawerOpen,
      scrim,
      openDrawer,
      closeDrawer,
      notesRead,
      syncing,
      retrySync,
    ],
  );
  return <ChromeContext.Provider value={value}>{children}</ChromeContext.Provider>;
}

function useChromeContext(): Chrome {
  const c = useContext(ChromeContext);
  if (!c) throw new Error('ChromeProvider is missing (it wraps each app layout)');
  return c;
}

export function usePanels() {
  const c = useChromeContext();
  return {
    panel: c.panel,
    openPanel: c.openPanel,
    closePanel: c.closePanel,
    panelOpener: c.panelOpener,
    registerTrigger: c.registerTrigger,
    isTrigger: c.isTrigger,
  };
}

export function useDrawer(): {
  open: boolean;
  scrim: { shown: boolean; on: boolean };
  openDrawer: (from: HTMLElement | null) => void;
  closeDrawer: () => void;
} {
  const c = useChromeContext();
  return { open: c.drawerOpen, scrim: c.scrim, openDrawer: c.openDrawer, closeDrawer: c.closeDrawer };
}

export function useNotesRead(): [boolean, () => void] {
  const c = useChromeContext();
  return [c.notesRead, c.markNotesRead];
}

/** a sync retry: `syncing` while it runs, `retry()` starts one (Syncing, then Sync failed after 2.4s) */
export function useSyncRetry(): { syncing: boolean; retry: () => void } {
  const c = useContext(ChromeContext);
  return c ? { syncing: c.syncing, retry: c.retrySync } : { syncing: false, retry: () => {} };
}
