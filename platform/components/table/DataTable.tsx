'use client';
/* AIC Creator Platform: the quiet table (Mercury). Real <table> markup, one look everywhere.

   Header buttons sort (aria-sort). Inside a <TableBox> the rows follow its filters, a checkbox column feeds its
   bulk bar, and the active table's rows are what Export CSV writes. A row with a side sheet opens it from its name
   or anywhere on the row; on phones a wide table fades at the right edge while there is more to the side.
   Rows hide with the hidden attribute rather than leaving the DOM, so :last-child rules keep their rows. */
import {
  Fragment,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
  type RefObject,
} from 'react';
import { Img } from '@/components/media/Img';
import { useSyncRetry } from '@/components/providers/ChromeProvider';
import { useToast } from '@/components/providers/ToastProvider';
import { Icon } from '@/components/ui/Icon';
import { cx } from '@/lib/cx';
import type { TableData } from '@/lib/types';
import { avatar, cellText, formCell, linkCell, moneyCell, person, pill, placesCell } from './cells';
import { RowSheet, type SheetConfig } from './RowSheets';
import { RIGHT, UNSORTED, readSpec, rowId, slug, sortValue, type Col, type TableSpec } from './spec';
import { useTableActive, useTableBox } from './TableBox';

export type DataTableProps = TableSpec & {
  data: TableData;
  /** creator name to their stock portrait (listFeaturedCreators) */
  portraits: Record<string, string>;
  /** the six form weeks (getFormWeeks) */
  weeks: string[];
  /** each row opens this side sheet of its own figures */
  sheet?: SheetConfig;
  /** names this table's rows in its box (selection, patches); defaults to the label */
  tableKey?: string;
  /** the table the box's Export CSV and Clear selection use (the shown month or view) */
  active?: boolean;
};

type RowRefs = { opener: RefObject<HTMLButtonElement | null>; who: RefObject<HTMLSpanElement | null> };

/** One row. It holds its name button (a click anywhere on the row opens the sheet from there, and focus returns
    to it) and its name cell (after a review decision, focus moves there a frame later, once the closing dialog has
    handed focus back). */
function TableRow({
  id,
  hidden,
  selected,
  sheet,
  onOpen,
  focus,
  onFocused,
  children,
}: {
  id?: string;
  hidden: boolean;
  selected: boolean;
  sheet: boolean;
  onOpen: (opener: HTMLElement) => void;
  focus: boolean;
  onFocused: () => void;
  children: (refs: RowRefs) => ReactNode;
}) {
  const opener = useRef<HTMLButtonElement>(null);
  const who = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!focus) return;
    const f = window.requestAnimationFrame(() => {
      who.current?.focus();
      onFocused();
    });
    return () => window.cancelAnimationFrame(f);
  }, [focus, onFocused]);
  const onClick = (e: MouseEvent<HTMLTableRowElement>) => {
    if ((e.target as Element).closest('a, button, input, label') || !opener.current) return;
    onOpen(opener.current);
  };
  return (
    <tr
      id={id}
      hidden={hidden}
      className={selected ? 'is-selected' : undefined}
      data-row={sheet ? '' : undefined}
      onClick={sheet ? onClick : undefined}
    >
      {children({ opener, who })}
    </tr>
  );
}

type Row = { key: string; ri: number; r: string[]; values: string[]; extra: string; search: string; noAction: boolean };

export function DataTable(props: DataTableProps) {
  const inActive = useTableActive();
  const { data, portraits, weeks, sheet, tableKey, active = inActive } = props;
  const spec = useMemo(() => readSpec(data, props), [data, props]);
  const box = useTableBox();
  const toast = useToast();
  const { syncing, retry } = useSyncRetry();
  const [sort, setSort] = useState<{ col: number; dir: 'ascending' | 'descending' } | null>(null);
  /* the row whose sheet is open, or was open last (a closed sheet keeps its row, so focus can go back to it) */
  const [sheetRow, setSheetRow] = useState<{ key: string; open: boolean; opener: HTMLElement | null } | null>(null);
  const openSheet = (key: string, opener: HTMLElement | null) => setSheetRow({ key, open: true, opener });
  const closeSheet = () => setSheetRow((s) => s && { ...s, open: false });
  const [scroll, setScroll] = useState({ wide: false, end: false, measured: false });
  const scrollRef = useRef<HTMLDivElement>(null);
  const selectAllRef = useRef<HTMLInputElement>(null);
  const tkey = tableKey ?? props.label;
  const { head, cols, extra } = spec;

  /* rows with their patches (a bulk action or a review decision), and what the filters read */
  const rows: Row[] = useMemo(
    () =>
      spec.rows.map((r, ri) => {
        const key = tkey + ':' + ri;
        const p = box?.patches[key];
        const values = p ? head.map((h, i) => (h in p ? p[h] : r[i])) : r;
        const extraValue = extra ? (p?.[extra.head] ?? extra.value) : '';
        return { key, ri, r, values, extra: extraValue, search: r.join(' ').toLowerCase(), noAction: !!p?.__noAction };
      }),
    [spec, head, extra, tkey, box?.patches],
  );

  const filterOf = (row: Row) => (spec.filter !== null ? row.values[spec.filter] : row.extra);
  const shown = (row: Row) => {
    if (!box) return true;
    const q = box.query.trim().toLowerCase();
    if (box.chip && filterOf(row) !== box.chip) return false;
    if (q && row.search.indexOf(q) < 0) return false;
    for (const v of Object.values(box.selects)) if (v && row.search.indexOf(v.toLowerCase()) < 0) return false;
    if (box.creator && row.search.indexOf(box.creator.toLowerCase()) < 0) return false;
    return true;
  };

  const ordered = useMemo(() => {
    if (!sort) return rows;
    const col = cols[sort.col];
    const num = RIGHT.has(col.type);
    return rows.slice().sort((x, y) => {
      const a = sortValue(x.values[col.i] ?? '');
      const c = sortValue(y.values[col.i] ?? '');
      const d = num ? parseFloat(a) - parseFloat(c) : a.localeCompare(c);
      return sort.dir === 'ascending' ? d : -d;
    });
  }, [rows, sort, cols]);

  const visible = rows.filter(shown);
  const selectable = !!props.select && !!box;
  const isSelected = (row: Row) => selectable && box!.selected.has(row.key);
  const picked = rows.filter(isSelected).length;

  /* the header checkbox: checked when every row is, part-checked (a DOM property only) when some are */
  useEffect(() => {
    if (selectAllRef.current) selectAllRef.current.indeterminate = picked > 0 && picked < rows.length;
  }, [picked, rows.length]);

  const sub = (r: string[]) => (spec.sub !== null ? r[spec.sub] : '');
  const toggleLabel = (col: Col, r: string[]) => col.shown + ', ' + r[cols[0].i];

  /* what Export CSV writes: the shown columns, as the cells read on screen */
  const csv = useCallback(
    (selectedOnly: boolean) => {
      const out: string[][] = [cols.map((c) => c.shown).concat(extra ? [extra.head] : [])];
      const pick = selectedOnly ? ordered.filter((row) => box?.selected.has(row.key)) : ordered.filter(shown);
      pick.forEach((row) => {
        const r = row.values;
        out.push(
          cols
            .map((c) => {
              const v = c.i < r.length ? r[c.i] : '';
              const joined = c.type === 'lead' ? spec.join[v.trim()] : undefined;
              return cellText(c.type, v, {
                sub: c.type === 'person' || c.type === 'lead' ? sub(r) : undefined,
                line: joined ? joined[1] : undefined,
                linkbase: props.linkbase,
                settleRow: spec.settlerow !== null && ['Settling', 'Settling pill'].includes(r[spec.settlerow].trim()),
                toggleLabel: toggleLabel(c, r),
              });
            })
            .concat(extra ? [row.extra] : []),
        );
      });
      return out;
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `shown` reads the same box state listed here
    [cols, extra, ordered, box?.selected, box?.query, box?.chip, box?.selects, box?.creator, spec, props.linkbase],
  );

  useEffect(() => {
    if (box && active) box.registerTable(csv, selectAllRef.current);
  }, [box, active, csv]);

  useEffect(() => {
    box?.registerRows(tkey, (key) => {
      const row = rows.find((r) => r.key === key);
      if (!row) return undefined;
      const rec: Record<string, string> = Object.fromEntries(head.map((h, i) => [h, row.values[i]]));
      if (extra) rec[extra.head] = row.extra;
      return rec;
    });
  }, [box, tkey, rows, head, extra]);

  /* wide tables on phones: a right-edge fade says there is more to the side (checkpoint 3 a6) */
  useEffect(() => {
    const sc = scrollRef.current;
    if (!sc) return;
    const update = () => {
      const more = sc.scrollWidth - sc.clientWidth > 2;
      const end = !more || sc.scrollLeft + sc.clientWidth >= sc.scrollWidth - 2;
      setScroll((s) => (s.wide === more && s.end === end && s.measured ? s : { wide: more, end, measured: true }));
    };
    update();
    sc.addEventListener('scroll', update, { passive: true });
    const ro = new ResizeObserver(update);
    ro.observe(sc);
    return () => {
      sc.removeEventListener('scroll', update);
      ro.disconnect();
    };
  }, []);

  const sortBy = (ci: number) => {
    const col = cols[ci];
    const num = RIGHT.has(col.type);
    const now = sort && sort.col === ci ? sort.dir : 'none';
    let dir: 'ascending' | 'descending' = now === 'descending' ? 'ascending' : 'descending';
    if (!num && now === 'none') dir = 'ascending';
    setSort({ col: ci, dir });
  };

  const headCells: ReactNode[] = [];
  if (props.select)
    headCells.push(
      <th key="sel" className="m-table__check" scope="col">
        <input
          ref={selectAllRef}
          className="a-check"
          type="checkbox"
          aria-label="Select all rows"
          checked={rows.length > 0 && picked === rows.length}
          onChange={(e) =>
            box?.setSelected(
              visible.map((r) => r.key),
              e.target.checked,
            )
          }
        />
      </th>,
    );
  cols.forEach((col, ci) => {
    const cls = 'm-table__th -' + col.type + (RIGHT.has(col.type) ? ' -r' : '');
    if (UNSORTED.has(col.type))
      headCells.push(
        <th key={ci} className={cls} scope="col">
          {col.shown}
        </th>,
      );
    else
      headCells.push(
        <th key={ci} className={cls} scope="col" aria-sort={sort && sort.col === ci ? sort.dir : 'none'}>
          <button className="m-table__sort" type="button" onClick={() => sortBy(ci)}>
            {col.shown}
            <Icon name="i-chev" className="a-svg m-table__sortIco" />
          </button>
        </th>,
      );
  });
  if (extra)
    headCells.push(
      <th key="extra" className="m-table__th -pill" scope="col">
        {extra.head}
      </th>,
    );
  if (spec.action)
    headCells.push(
      <th key="act" className="m-table__th -act" scope="col">
        <span className="sr-only">Actions</span>
      </th>,
    );

  const cell = (col: Col, row: Row, inSheet: boolean, refs?: RowRefs): ReactNode => {
    const r = row.values;
    const v = col.i < r.length ? r[col.i] : '';
    let link: string | undefined = spec.links[v.trim()];
    if (col.type === 'lead' && props.hash && cols[0].i === col.i) link = '#' + slug(v);
    switch (col.type) {
      case 'person':
        return person(v, sub(r), avatar(v, props.avatar || 'initials', portraits), {
          link,
          inSheet,
          opens: sheet && !link ? (e) => openSheet(row.key, e.currentTarget) : undefined,
          openerRef: refs?.opener,
          whoRef: refs?.who,
          whoFocusable: !inSheet && !!box?.patches[row.key]?.__decided,
        });
      case 'lead': {
        let label: string | undefined;
        if (props.arialabel && link)
          label = props.arialabel.replace(/\[([^\]]+)\]/g, (_m, k: string) => r[head.indexOf(k)]);
        const name = link ? (
          <a className="m-table__link" aria-label={label} href={link}>
            {v}
          </a>
        ) : (
          v
        );
        const key = v.trim();
        const joined = spec.join[key];
        if (!joined)
          return (
            <span className="m-table__lead">
              {name}
              {spec.sub !== null ? <small>{r[spec.sub]}</small> : null}
            </span>
          );
        const photo = spec.photos[key] || joined[0];
        return (
          <span className="m-table__prod">
            <Img
              src={photo.trim() + '.jpg'}
              className={'a-thumb m-table__thumb' + (key in spec.photocls ? ' ' + spec.photocls[key] : '')}
              alt=""
              sizes={props.thumbsizes || '44px'}
            />
            <span className="m-table__lead">
              {name}
              <small>{joined[1]}</small>
            </span>
          </span>
        );
      }
      case 'money':
        return moneyCell(
          v,
          spec.settlerow !== null && ['Settling', 'Settling pill'].includes(r[spec.settlerow].trim()),
        );
      case 'settle':
        return moneyCell(v, true);
      case 'num': {
        const body = v.indexOf(', ') > -1 ? moneyCell(v) : v;
        return col.shown in spec.units && !inSheet ? (
          <>
            {body}
            <span className="m-table__unit">{spec.units[col.shown]}</span>
          </>
        ) : (
          body
        );
      }
      case 'suffix':
        return linkCell(
          (props.linkbase || '') + v.trim(),
          (r[head.indexOf('Creator')] + ' ' + r[head.indexOf('Placement')]).trim(),
          inSheet,
        );
      case 'pill':
        return pill(v);
      case 'link': {
        const who = head.indexOf('Creator') > -1 ? r[head.indexOf('Creator')] : '';
        const where = head.indexOf('Placement') > -1 ? r[head.indexOf('Placement')] : '';
        return linkCell(v, (who + ' ' + where).trim(), inSheet);
      }
      case 'form':
        return formCell(v, weeks);
      case 'places':
        return placesCell(v);
      case 'toggle':
        return inSheet ? null : (
          <label className="a-switch">
            <input
              type="checkbox"
              role="switch"
              defaultChecked={v.trim().toLowerCase() === 'on'}
              onChange={() => toast('Saved')}
            />
            <span className="sr-only">{toggleLabel(col, r)}</span>
          </label>
        );
      case 'wait': {
        const n = v.trim().match(/^(\d+)/);
        const late =
          !!n && parseInt(n[1], 10) >= 5; /* design call: a review waiting five days or more shows in brick */
        return <span className={'m-table__wait' + (late ? ' -late' : '')}>{v}</span>;
      }
      case 'meta':
        return (
          <span className="m-table__meta">
            {link ? (
              <a className="m-table__link" href={link}>
                {v}
              </a>
            ) : (
              v
            )}
          </span>
        );
      default:
        return link ? (
          <a className="m-table__link" href={link}>
            {v}
          </a>
        ) : (
          v
        );
    }
  };

  const labelled = !!sheet || !!props.unit || spec.cards.size > 0;
  const actionCell = (row: Row): ReactNode => {
    const a = spec.action;
    if (!a) return null;
    const r = row.values;
    const show = !row.noAction && (a.col === null || a.values.includes(r[a.col].trim()));
    if (!show) return null;
    const who = <span className="sr-only">{' ' + r[cols[0].i]}</span>;
    if (a.href)
      return (
        <a className="a-button -secondary m-table__act" href={a.href}>
          {a.label}
          {who}
        </a>
      );
    if (a.label === 'Retry now')
      return (
        <button
          className={cx('a-button -secondary m-table__act', syncing && 'is-syncing')}
          type="button"
          disabled={syncing}
          onClick={retry}
        >
          {syncing ? (
            'Syncing'
          ) : (
            <>
              {a.label}
              {who}
            </>
          )}
        </button>
      );
    const rowRecord = Object.fromEntries(head.map((h, i) => [h, r[i]]));
    return (
      <button
        className="a-button -secondary m-table__act"
        type="button"
        onClick={(e) => box?.setAction({ label: a.label, key: row.key, row: rowRecord, opener: e.currentTarget })}
      >
        {a.label}
        {who}
      </button>
    );
  };

  const openRowData = sheetRow ? rows.find((r) => r.key === sheetRow.key) : undefined;

  return (
    <div
      className={cx(
        'm-table',
        spec.cards.size > 0 && '-cards',
        scroll.measured && scroll.wide && 'is-wide',
        scroll.measured && scroll.end && 'is-end',
      )}
      id={props.id}
    >
      <div ref={scrollRef} className="m-table__scroll" tabIndex={0} role="region" aria-label={props.label}>
        <table className="m-table__t">
          <thead>
            <tr>{headCells}</tr>
          </thead>
          <tbody>
            {ordered.map((row) => {
              const r = row.values;
              return (
                <TableRow
                  key={row.key}
                  id={rowId(spec, props, row.r)}
                  hidden={!shown(row)}
                  selected={isSelected(row)}
                  sheet={!!sheet}
                  onOpen={(opener) => openSheet(row.key, opener)}
                  focus={box?.focusRow === row.key}
                  onFocused={() => box?.setFocusRow(null)}
                >
                  {(refs) => (
                    <>
                      {props.select && (
                        <td className="m-table__check">
                          <input
                            className="a-check"
                            type="checkbox"
                            aria-label={'Select ' + r[cols[0].i]}
                            checked={isSelected(row)}
                            onChange={(e) => box?.setSelected([row.key], e.target.checked)}
                          />
                        </td>
                      )}
                      {cols.map((col, ci) => (
                        <td
                          key={ci}
                          className={'-' + col.type + (RIGHT.has(col.type) ? ' -r' : '')}
                          data-label={labelled ? col.shown : undefined}
                          data-card={spec.cards.has(col.shown) ? '' : undefined}
                        >
                          {cell(col, row, false, refs)}
                        </td>
                      ))}
                      {extra && (
                        <td className="-pill" data-card={spec.cards.has(extra.head) ? '' : undefined}>
                          {pill(row.extra)}
                        </td>
                      )}
                      {spec.action && <td className="-act">{actionCell(row)}</td>}
                    </>
                  )}
                </TableRow>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="m-table__empty" hidden={visible.length > 0 || !box}>
        {props.empty ?? (
          <>
            {'Nothing matches these filters. '}
            <button className="a-link" type="button" onClick={() => box?.clearFilters()}>
              Clear filters
            </button>
          </>
        )}
      </p>
      {props.caption ? <p className="m-table__caption u-note">{props.caption}</p> : null}
      {sheet && (
        <RowSheet
          config={sheet}
          open={!!sheetRow?.open}
          onClose={closeSheet}
          opener={sheetRow?.opener ?? null}
          record={openRowData ? Object.fromEntries(head.map((h, i) => [h, openRowData.values[i]])) : null}
          extra={extra && openRowData ? { head: extra.head, value: openRowData.extra } : extra}
          picture={openRowData ? avatar(openRowData.values[cols[0].i], props.avatar || 'initials', portraits) : null}
          cellFor={(name) => {
            if (!openRowData) return null;
            if (extra && name === extra.head) return pill(openRowData.extra);
            const col = cols.find((c) => head[c.i] === name);
            return col ? <Fragment>{cell(col, openRowData, true)}</Fragment> : undefined;
          }}
          hasCell={(name) => (extra && name === extra.head) || cols.some((c) => head[c.i] === name)}
        />
      )}
    </div>
  );
}
