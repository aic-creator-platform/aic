'use client';
/* AIC Creator Platform: a table box, the state a toolbar shares with the tables under it.

   - filters: the pressed chip, the search field, the selects, and a creator from ?creator=; every table in the box
     shows only the rows that match them all. ?status= presses that chip (a notification's link).
   - selection and the bulk bar; patches: the rows a bulk action or a review decision changed (their status).
   - the active table's CSV, for Export CSV. A row action (Review) is handed to the screen that handles it.
   TableBox renders no element: the toolbar and the tables keep their own markup. */
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type ReactNode,
  Children,
  isValidElement,
  type ReactElement,
} from 'react';
import { useToast } from '@/components/providers/ToastProvider';
import { downloadText, toCsv } from '@/lib/client/files';
import { replaceSearch, useSearchParam } from '@/lib/hooks/useUrl';
import { Dropdown } from '@/components/ui/Dropdown';

export type Patch = Record<string, string>;
export type RowAction = { label: string; key: string; row: Record<string, string>; opener: HTMLElement };
type Exporter = (selectedOnly: boolean) => string[][];

type Box = {
  chip: string;
  pressChip: (value: string) => void;
  query: string;
  setQuery: (q: string) => void;
  selects: Record<string, string>;
  setSelect: (name: string, value: string) => void;
  creator: string | null;
  clearFilters: () => void;
  /** the search field registers itself, so Clear filters can put focus back in it */
  registerSearch: (el: HTMLInputElement | null) => void;
  selected: Set<string>;
  setSelected: (keys: string[], on: boolean) => void;
  patches: Record<string, Patch>;
  patch: (keys: string[], p: Patch) => void;
  action: RowAction | null;
  setAction: (a: RowAction | null) => void;
  focusRow: string | null;
  setFocusRow: (key: string | null) => void;
  registerTable: (exporter: Exporter | null, selectAll: HTMLInputElement | null) => void;
  /** a table lends the box its rows as they show now (patches applied), so bulk actions can read them */
  registerRows: (table: string, rows: (key: string) => Record<string, string> | undefined) => void;
  statusOf: (key: string) => string | undefined;
  /** a row as it shows now, by its key (Lens pass R08: the payout dialog totals the picked statements) */
  rowOf: (key: string) => Record<string, string> | undefined;
  exportCsv: (name: string) => void;
  focusSelectAll: () => void;
};

const BoxContext = createContext<Box | null>(null);

/** a chip's value as a URL tab: "Under review" > under-review */
export const chipSlug = (v: string) => v.toLowerCase().replace(/[^a-z0-9]+/g, '-');

export function TableBox({
  chips = [],
  creatorParam,
  tabParam,
  children,
}: {
  /** the chip values ?status= may press */
  chips?: string[];
  /** the chips act as tabs kept in the URL under this name (?tab=approved): a refresh keeps the tab, pressing the
      pressed tab keeps it, and the "" chip (All) takes the parameter off */
  tabParam?: string;
  /** ?creator=: fills the search field, or (a box with no search) filters the rows to that creator */
  creatorParam?: 'search' | 'filter';
  children: ReactNode;
}) {
  const toast = useToast();
  const status = useSearchParam('status');
  const tabQ = useSearchParam(tabParam ?? 'tab');
  const creatorQ = useSearchParam('creator');
  const [chipState, setChip] = useState<string | null>(null);
  const [queryState, setQueryState] = useState<string | null>(null);
  const [selects, setSelects] = useState<Record<string, string>>({});
  const [creatorCleared, setCreatorCleared] = useState(false);
  const [selected, setSelectedState] = useState<Set<string>>(new Set());
  const [patches, setPatches] = useState<Record<string, Patch>>({});
  const [action, setAction] = useState<RowAction | null>(null);
  const [focusRow, setFocusRow] = useState<string | null>(null);
  const [searchEl, setSearchEl] = useState<HTMLInputElement | null>(null);
  const table = useRef<{ exporter: Exporter | null; selectAll: HTMLInputElement | null }>({
    exporter: null,
    selectAll: null,
  });
  const rowsOf = useRef(new Map<string, (key: string) => Record<string, string> | undefined>());

  /* the URL's opening state until the visitor changes it */
  const fromTab = tabParam && tabQ ? (chips.find((c) => chipSlug(c) === tabQ) ?? null) : null;
  const chip = chipState ?? fromTab ?? (status && chips.includes(status) ? status : '');
  const query = queryState ?? (creatorParam === 'search' && creatorQ ? creatorQ : '');
  const creator = creatorParam === 'filter' && creatorQ && !creatorCleared ? creatorQ : null;

  const clearFilters = useCallback(() => {
    setQueryState('');
    setSelects({});
    setChip('');
    setCreatorCleared(true);
    searchEl?.focus();
  }, [searchEl]);

  const value = useMemo<Box>(
    () => ({
      chip,
      pressChip: (v) => {
        if (!tabParam) return setChip(v === chip && v !== '' ? '' : v);
        setChip(v);
        replaceSearch({ [tabParam]: v ? chipSlug(v) : null, status: null });
      },
      query,
      setQuery: setQueryState,
      selects,
      setSelect: (name, v) => setSelects((s) => ({ ...s, [name]: v })),
      creator,
      clearFilters,
      registerSearch: setSearchEl,
      selected,
      setSelected: (keys, on) =>
        setSelectedState((s) => {
          const next = new Set(s);
          keys.forEach((k) => (on ? next.add(k) : next.delete(k)));
          return next;
        }),
      patches,
      patch: (keys, p) =>
        setPatches((s) => {
          const next = { ...s };
          keys.forEach((k) => (next[k] = { ...next[k], ...p }));
          return next;
        }),
      action,
      setAction,
      focusRow,
      setFocusRow,
      registerTable: (exporter, selectAll) => {
        table.current = { exporter, selectAll };
      },
      registerRows: (t, rows) => {
        rowsOf.current.set(t, rows);
      },
      statusOf: (key) => rowsOf.current.get(key.slice(0, key.lastIndexOf(':')))?.(key)?.Status,
      rowOf: (key) => rowsOf.current.get(key.slice(0, key.lastIndexOf(':')))?.(key),
      exportCsv: (name) => {
        const ex = table.current.exporter;
        if (!ex) return;
        const some = ex(true);
        downloadText(toCsv(some.length > 1 ? some : ex(false)), name + '.csv');
        toast('Your CSV is downloading.');
      },
      focusSelectAll: () => table.current.selectAll?.focus(),
    }),
    [chip, tabParam, query, selects, creator, clearFilters, selected, patches, action, focusRow, toast],
  );
  return <BoxContext.Provider value={value}>{children}</BoxContext.Provider>;
}

/** a table inside a box's markup that the box's filters, selection and export must not reach (statements:
    the Reconciliation tab) */
export function OutsideTableBox({ children }: { children: ReactNode }) {
  return <BoxContext.Provider value={null}>{children}</BoxContext.Provider>;
}

/** the box around a table, or null for a table that stands alone */
export function useTableBox(): Box | null {
  return useContext(BoxContext);
}

function useBox(): Box {
  const b = useContext(BoxContext);
  if (!b) throw new Error('this control goes inside <TableBox>');
  return b;
}

/** a status chip; pressing the pressed chip again shows every row */
export function TableChip({ value, children }: { value: string; children: ReactNode }) {
  const b = useBox();
  return (
    <button
      className="a-chip"
      type="button"
      aria-pressed={b.chip === value ? 'true' : 'false'}
      onClick={() => b.pressChip(value)}
    >
      {children}
    </button>
  );
}

export function TableSearch(props: Omit<ComponentPropsWithoutRef<'input'>, 'value' | 'onChange' | 'type'>) {
  const { registerSearch, query, setQuery } = useBox();
  return (
    <input {...props} ref={registerSearch} type="search" value={query} onChange={(e) => setQuery(e.target.value)} />
  );
}

/** a filter dropdown; its value must appear in a row for the row to show. The choices are written as <option>
    children (as for a select): each one's value, or its text when it has none. */
export function TableSelect({ name, label, children }: { name: string; label?: string; children: ReactNode }) {
  const b = useBox();
  const options = Children.toArray(children)
    .filter(
      (c): c is ReactElement<{ value?: string; children?: ReactNode }> => isValidElement(c) && c.type === 'option',
    )
    .map((o) => {
      const text = Children.toArray(o.props.children).join('');
      return { value: o.props.value ?? text, label: text };
    });
  return (
    <Dropdown
      className="-pill"
      label={label ?? name}
      value={b.selects[name] ?? ''}
      onChange={(v) => b.setSelect(name, v)}
      options={options}
    />
  );
}

export function ExportCsvButton({
  name,
  children,
  onClick,
  ...rest
}: ComponentPropsWithoutRef<'button'> & { name: string }) {
  const b = useBox();
  return (
    <button
      type="button"
      {...rest}
      onClick={(e) => {
        onClick?.(e);
        b.exportCsv(name);
      }}
    >
      {children}
    </button>
  );
}

/** the bulk bar's count and its Clear selection button */
export function BulkCount({ count }: { count: number }) {
  return (
    <span className="m-bulk__count" aria-live="polite">
      {count + ' selected'}
    </span>
  );
}

export function ClearSelection() {
  const b = useBox();
  return (
    <button
      className="a-button -secondary -sm"
      type="button"
      onClick={() => {
        b.setSelected([...b.selected], false);
        b.focusSelectAll();
      }}
    >
      Clear selection
    </button>
  );
}

/** whether the tables inside are the ones showing (a month or a view); Export CSV and Clear selection use those */
const ActiveContext = createContext(true);

export function TableActive({ value, children }: { value: boolean; children: ReactNode }) {
  return <ActiveContext.Provider value={value}>{children}</ActiveContext.Provider>;
}

export function useTableActive(): boolean {
  return useContext(ActiveContext);
}
