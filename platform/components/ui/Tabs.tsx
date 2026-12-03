'use client';
/* AIC Creator Platform: tabs (role=tablist). Arrow keys move and select (wrapping), Home and End jump; a click
   selects and puts the tab in the hash, and a hash that names a tab opens it (/brand/settings#team).

   <Tabs ids={['amazon', 'api-keys', 'team']}> holds the state and renders nothing; <Tab> and <TabPanel> go
   wherever the markup puts them, and the panels' content stays server-rendered. */
import {
  createContext,
  useContext,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { stepFor } from '@/lib/hooks/useFocus';
import { replaceHash, useHash } from '@/lib/hooks/useUrl';

type Ctx = {
  ids: string[];
  selected: string;
  select: (id: string, how: 'click' | 'key') => void;
  vertical: boolean;
  register: (id: string, el: HTMLElement | null) => void;
  focus: (id: string) => void;
};

const TabsContext = createContext<Ctx | null>(null);

export function Tabs({
  ids,
  initial = ids[0],
  vertical = false,
  hash = true,
  onSelect,
  children,
}: {
  ids: string[];
  initial?: string;
  vertical?: boolean;
  /** clicks write the tab to the hash, and the hash picks the first tab */
  hash?: boolean;
  onSelect?: (id: string) => void;
  children: ReactNode;
}) {
  const url = useHash();
  const [picked, setPicked] = useState<string | null>(null);
  const els = useRef(new Map<string, HTMLElement>());
  const fromHash = hash && ids.includes(url) ? url : null;
  const selected = picked ?? fromHash ?? initial;
  const value: Ctx = {
    ids,
    selected,
    vertical,
    select(id, how) {
      setPicked(id);
      onSelect?.(id);
      if (how === 'click' && hash) replaceHash(id);
    },
    register(id, el) {
      if (el) els.current.set(id, el);
      else els.current.delete(id);
    },
    focus(id) {
      els.current.get(id)?.focus();
    },
  };
  return <TabsContext.Provider value={value}>{children}</TabsContext.Provider>;
}

export function useTabs(): Ctx {
  const c = useContext(TabsContext);
  if (!c) throw new Error('<Tab> and <TabPanel> go inside <Tabs>');
  return c;
}

export function Tab({
  id,
  panel,
  children,
  ...rest
}: ComponentPropsWithoutRef<'button'> & { id: string; panel: string }) {
  const t = useTabs();
  const on = t.selected === id;
  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    const at = t.ids.indexOf(id);
    const to = stepFor(e.key, at, t.ids.length, { wrap: true, vertical: t.vertical });
    if (to === null) return;
    e.preventDefault();
    t.select(t.ids[to], 'key');
    t.focus(t.ids[to]);
  };
  return (
    <button
      {...rest}
      ref={(el) => t.register(id, el)}
      type="button"
      role="tab"
      id={id}
      aria-controls={panel}
      aria-selected={on ? 'true' : 'false'}
      tabIndex={on ? 0 : -1}
      onClick={() => t.select(id, 'click')}
      onKeyDown={onKeyDown}
    >
      {children}
    </button>
  );
}

export function TabPanel({
  id,
  tab,
  as: As = 'section',
  children,
  ...rest
}: ComponentPropsWithoutRef<'section'> & {
  id: string;
  tab: string;
  as?: 'section' | 'div';
}) {
  const t = useTabs();
  return (
    <As {...rest} id={id} role="tabpanel" aria-labelledby={tab} hidden={t.selected !== tab}>
      {children}
    </As>
  );
}
