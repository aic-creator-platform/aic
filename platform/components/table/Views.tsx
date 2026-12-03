'use client';
/* AIC Creator Platform: chips that switch between whole tables (admin creators: All, Active, Invited, Applied).
   Two chips may show the same table (All and Active); the pager under them says the pressed chip's range. */
import { createContext, useContext, useState, type ReactNode } from 'react';
import { TableActive } from './TableBox';

type Ctx = { chip: string; table: string; pager: string; press: (chip: string, table: string, pager: string) => void };
const ViewsContext = createContext<Ctx | null>(null);

function useViews(): Ctx {
  const c = useContext(ViewsContext);
  if (!c) throw new Error('view parts go inside <Views>');
  return c;
}

export function Views({
  chip,
  table,
  pager,
  children,
}: {
  chip: string;
  table: string;
  pager: string;
  children: ReactNode;
}) {
  const [now, setNow] = useState({ chip, table, pager });
  return (
    <ViewsContext.Provider value={{ ...now, press: (c, t, p) => setNow({ chip: c, table: t, pager: p }) }}>
      {children}
    </ViewsContext.Provider>
  );
}

export function ViewChip({
  label,
  table,
  pager,
  children,
}: {
  label: string;
  table: string;
  pager: string;
  children: ReactNode;
}) {
  const v = useViews();
  return (
    <button
      className="a-chip"
      type="button"
      aria-pressed={v.chip === label ? 'true' : 'false'}
      onClick={() => v.press(label, table, pager)}
    >
      {children}
    </button>
  );
}

export function ViewPanel({ id, children }: { id: string; children: ReactNode }) {
  const v = useViews();
  return (
    <div id={id} hidden={v.table !== id}>
      <TableActive value={v.table === id}>{children}</TableActive>
    </div>
  );
}

export function ViewPagerText() {
  return <span>{useViews().pager}</span>;
}
