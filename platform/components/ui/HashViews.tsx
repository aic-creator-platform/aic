'use client';
/* AIC Creator Platform: views of one page chosen by the hash (a campaign's detail lives on its list page and opens
   at /brand/campaigns#winter-glow). The fallback view shows when the hash names none of them; opening a view
   scrolls to the top. */
import { createContext, useContext, useEffect, type ReactNode } from 'react';
import { useHash } from '@/lib/hooks/useUrl';

const ViewsContext = createContext<{ hash: string; names: string[] }>({ hash: '', names: [] });

export function HashViews({ names, children }: { names: string[]; children: ReactNode }) {
  const hash = useHash();
  const hit = names.includes(hash);
  useEffect(() => {
    if (hit) window.scrollTo(0, 0);
  }, [hash, hit]);
  return <ViewsContext.Provider value={{ hash, names }}>{children}</ViewsContext.Provider>;
}

export function HashView({
  name,
  fallback = false,
  children,
}: {
  name: string;
  fallback?: boolean;
  children: ReactNode;
}) {
  const { hash, names } = useContext(ViewsContext);
  const shown = hash === name || (fallback && !names.includes(hash));
  return <div hidden={!shown}>{children}</div>;
}
