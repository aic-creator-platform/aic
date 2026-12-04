'use client';
/* AIC Creator Platform: statements and payouts, month by month. The month select switches the table, its status
   chips and the pager (?month= opens on one); picked rows can be approved, and approved ones locked, from the bulk
   bar (the month still settling cannot be locked yet). */
import { useEffect, useState, type ReactNode } from 'react';
import {
  BulkCount,
  ClearSelection,
  TableActive,
  TableChip,
  TableSelect,
  useTableBox,
} from '@/components/table/TableBox';
import { Icon } from '@/components/ui/Icon';
import { useToast } from '@/components/providers/ToastProvider';
import { PayDialog, recKey, shortDate, usePayouts } from './Payouts';
import { useSearchParam } from '@/lib/hooks/useUrl';
import type { StatementStatus } from '@/lib/types';

export const STATUSES: StatementStatus[] = ['Settling', 'Final', 'Approved', 'Locked', 'Paid'];

type Month = { month: string; label: string };
type Table = { month: string; pager: string; node: ReactNode };

export function Statements({
  months,
  current,
  settling,
  lockAfter,
  chips,
  tables,
  brands,
}: {
  months: Month[];
  current: string;
  settling: string;
  lockAfter: string;
  chips: { month: string; counts: Record<StatementStatus, number> }[];
  tables: Table[];
  brands: string[];
}) {
  const box = useTableBox()!;
  const param = useSearchParam('month');
  const [picked, setPicked] = useState<string | null>(null);
  const month = picked ?? (param && months.some((m) => m.month === param) ? param : current);
  const shown = tables.find((t) => t.month === month);
  const mine = [...box.selected].filter((k) => k.startsWith(month + ':'));

  const payouts = usePayouts();
  const toast = useToast();
  const [paying, setPaying] = useState(false);
  /* only locked statements can be paid */
  const payable = mine.filter((k) => box.statusOf(k) === 'Locked');
  const payTotal = payable.reduce((a, k) => a + Number((box.rowOf(k)?.Total ?? '0').replace(/[^\d.]/g, '')), 0);

  /* statements paid from the Reconciliation drill-down show as Paid here too, with their batch's details */
  const { paidIds, batches } = payouts;
  useEffect(() => {
    if (!paidIds.size) return;
    for (const t of tables) {
      const hits: string[] = [];
      for (let i = 0; ; i++) {
        const k = t.month + ':' + i;
        const r = box.rowOf(k);
        if (!r) break;
        if (r.Status !== 'Paid' && paidIds.has(recKey(t.month, r.Creator ?? '', r.Brand ?? ''))) hits.push(k);
      }
      if (!hits.length) continue;
      const b = batches.find((x) => x.month === t.month);
      box.patch(
        hits,
        b ? { Status: 'Paid', 'Paid on': b.date, Method: b.method, Reference: b.reference } : { Status: 'Paid' },
      );
    }
  }, [paidIds, batches, tables, box]);

  /* Approve, or Lock: a row is locked only once it is approved; rows that change leave the selection */
  function bulk(status: 'Approved' | 'Locked') {
    const done = mine.filter((k) => {
      if (status === 'Approved') return true;
      const now = box.statusOf(k);
      return now === 'Approved' || now === 'Locked';
    });
    box.patch(done, { Status: status });
    box.setSelected(done, false);
  }

  return (
    <>
      <div className="m-toolbar -flush">
        <label className="a-select">
          <span className="sr-only">Month</span>
          <select value={month} onChange={(e) => setPicked(e.target.value)}>
            {months.map((m) => (
              <option value={m.month} key={m.month}>
                {m.label}
              </option>
            ))}
          </select>
          <Icon name="i-chev" />
        </label>
        <label className="a-select">
          <span className="sr-only">Brand</span>
          <TableSelect name="brand">
            <option value="">All brands</option>
            {brands.map((b) => (
              <option key={b}>{b}</option>
            ))}
          </TableSelect>
          <Icon name="i-chev" />
        </label>
        {chips.map(({ month: m, counts }) => (
          <div className="m-chips" role="group" aria-label="Status" data-month-chips={m} hidden={m !== month} key={m}>
            {STATUSES.map((st) => (
              <TableChip key={st} value={st}>
                {st}
                <span className="a-chip__count">{counts[st]}</span>
              </TableChip>
            ))}
          </div>
        ))}
      </div>
      {tables.map((t) => (
        <div data-month-table={t.month} hidden={t.month !== month} key={t.month}>
          <TableActive value={t.month === month}>{t.node}</TableActive>
        </div>
      ))}
      <p className="m-table__empty" hidden={!!shown}>
        Nothing matches these filters.
      </p>
      <div className="m-pager" hidden={!shown}>
        <span>{shown?.pager ?? ''}</span>
        <span className="m-pager__btns">
          <button className="a-button -secondary -sm" type="button" disabled>
            Previous
          </button>
          <button className="a-button -secondary -sm" type="button" disabled>
            Next
          </button>
        </span>
      </div>
      <div className="m-notes2">
        <p className="u-note">
          Amazon Attribution reports purchases and sales but not returns, so record refunds here as adjustments. They
          show clearly on the creator&apos;s statement.
        </p>
        <p className="u-note">
          Attribution data uses a 14 day window, so sales figures keep updating for two weeks after each click.
        </p>
      </div>
      <div className="m-bulk" hidden={mine.length === 0} role="region" aria-label="Selected statements">
        <BulkCount count={mine.length} />
        <button className="a-button -onDark -sm" type="button" onClick={() => bulk('Approved')}>
          Approve selected
        </button>
        <button
          className="a-button -secondary -sm"
          type="button"
          disabled={month === settling}
          onClick={() => bulk('Locked')}
        >
          Lock selected
        </button>
        <button
          className="a-button -secondary -sm"
          type="button"
          disabled={payable.length === 0}
          onClick={() => setPaying(true)}
        >
          Mark as paid
        </button>
        <span className="m-bulk__note" hidden={month !== settling}>
          {'Ready to lock after ' + lockAfter}
        </span>
        <ClearSelection />
      </div>
      <PayDialog
        open={paying}
        onClose={() => setPaying(false)}
        count={payable.length}
        total={payTotal}
        onPaid={(f) => {
          const when = shortDate(f.date);
          box.patch(payable, { Status: 'Paid', 'Paid on': when, Method: f.method, Reference: f.reference });
          payouts.addBatch(
            {
              date: when,
              month,
              statements: payable.length,
              total: Math.round(payTotal * 100) / 100,
              method: f.method,
              reference: f.reference,
            },
            payable.map((k) => {
              const r = box.rowOf(k);
              return recKey(month, r?.Creator ?? '', r?.Brand ?? '');
            }),
          );
          box.setSelected(payable, false);
          setPaying(false);
          toast(payable.length + (payable.length === 1 ? ' statement' : ' statements') + ' marked as paid.');
        }}
      />
    </>
  );
}
