'use client';
/* AIC Creator Platform: the payout workflow (Lens pass R08, R27). One provider holds the payout batches; the
   Statements tab's bulk "Mark as paid", the Reconciliation drill-down and the Payouts tab all read and add to it.
   The dialog asks for the paid date, the method and a reference. */
import { createContext, useContext, useId, useState, type ReactNode } from 'react';
import { useToast } from '@/components/providers/ToastProvider';
import { Dialog } from '@/components/ui/Dialog';
import { Icon } from '@/components/ui/Icon';
import type { PayoutBatch, ReconMonth } from '@/lib/data/admin';
import { moneyText } from '@/lib/format';

export type PaidFields = { date: string; method: 'Bank transfer' | 'PayPal'; reference: string };

type Ctx = {
  batches: PayoutBatch[];
  /** statement ids paid in this session, from the drill-down or the Statements tab */
  paidIds: Set<string>;
  addBatch: (b: PayoutBatch, ids: string[]) => void;
};
const PayoutsContext = createContext<Ctx | null>(null);

export function PayoutsProvider({ initial, children }: { initial: PayoutBatch[]; children: ReactNode }) {
  const [batches, setBatches] = useState(initial);
  const [paidIds, setPaidIds] = useState<Set<string>>(new Set());
  return (
    <PayoutsContext.Provider
      value={{
        batches,
        paidIds,
        addBatch: (b, ids) => {
          setBatches((s) => [b, ...s]);
          setPaidIds((s) => new Set([...s, ...ids]));
        },
      }}
    >
      {children}
    </PayoutsContext.Provider>
  );
}

/** the key a paid statement is known by across the tabs: month, creator and brand */
export function recKey(month: string, creator: string, brand: string): string {
  return month + ':' + creator + '|' + brand;
}

export function usePayouts(): Ctx {
  const c = useContext(PayoutsContext);
  if (!c) throw new Error('usePayouts outside PayoutsProvider');
  return c;
}

/** "2026-12-04" to "Dec 4" */
export function shortDate(iso: string): string {
  const d = new Date(iso + 'T12:00:00');
  return (
    ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.getMonth()] +
    ' ' +
    d.getDate()
  );
}

/** Mark as paid: the paid date, the method and a reference, for `count` statements totalling `total` */
export function PayDialog({
  open,
  onClose,
  count,
  total,
  onPaid,
}: {
  open: boolean;
  onClose: () => void;
  count: number;
  total: number | null;
  onPaid: (f: PaidFields) => void;
}) {
  const [date, setDate] = useState('2026-12-04');
  const [method, setMethod] = useState<PaidFields['method']>('Bank transfer');
  const [reference, setReference] = useState('AIC-PAY-2612-B');
  /* the Statements tab and Reconciliation each hold a PayDialog, so the ids are per dialog */
  const uid = useId();
  return (
    <Dialog className="m-dialog m-payDialog" open={open} onClose={onClose} aria-labelledby={uid + '-title'}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!reference.trim() || !date) return;
          onPaid({ date, method, reference: reference.trim() });
        }}
      >
        <div className="m-dialog__head">
          <h2 className="m-dialog__title" id={uid + '-title'}>
            {'Mark ' + count + (count === 1 ? ' statement' : ' statements') + ' as paid'}
          </h2>
          <button className="a-iconButton" type="button" aria-label="Close" onClick={onClose}>
            <Icon name="i-x" />
          </button>
        </div>
        <div className="m-dialog__body">
          {total !== null ? (
            <p>{moneyText(total) + ' in all. Creators see the date and method on their statement.'}</p>
          ) : null}
          <div className="a-field">
            <label className="a-field__label" htmlFor={uid + '-date'}>
              Paid date
            </label>
            <input
              className="a-input"
              id={uid + '-date'}
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>
          <div className="a-field">
            <label className="a-field__label" htmlFor={uid + '-method'}>
              Method
            </label>
            <span className="a-select -field">
              <select
                id={uid + '-method'}
                value={method}
                onChange={(e) => {
                  const m = e.target.value as PaidFields['method'];
                  setMethod(m);
                  setReference('AIC-PAY-2612-' + (m === 'PayPal' ? 'P' : 'B'));
                }}
              >
                <option>Bank transfer</option>
                <option>PayPal</option>
              </select>
              <Icon name="i-chev" />
            </span>
          </div>
          <div className="a-field">
            <label className="a-field__label" htmlFor={uid + '-ref'}>
              Reference
            </label>
            <input
              className="a-input"
              id={uid + '-ref'}
              required
              value={reference}
              onChange={(e) => setReference(e.target.value)}
            />
          </div>
        </div>
        <div className="m-dialog__foot">
          <button className="a-button -secondary" type="button" onClick={onClose}>
            Cancel
          </button>
          <button className="a-button -primary" type="submit">
            Mark as paid
          </button>
        </div>
      </form>
    </Dialog>
  );
}

/** Reconciliation by month: a month opens the statements behind its difference, which can be paid from there */
export function Reconciliation({ months }: { months: ReconMonth[] }) {
  const { paidIds, addBatch } = usePayouts();
  const toast = useToast();
  const [open, setOpen] = useState<string | null>(null);
  const [paying, setPaying] = useState<string | null>(null);
  const rows = months.map((m) => {
    const unpaid = m.unpaid.filter((u) => !paidIds.has(recKey(m.month, u.creator, u.brand)));
    const extra = m.unpaid
      .filter((u) => paidIds.has(recKey(m.month, u.creator, u.brand)))
      .reduce((a, u) => a + u.total, 0);
    const paid = m.paid + extra;
    return { ...m, unpaid, paidNow: paid, diff: Math.round((m.locked - paid) * 100) / 100 };
  });
  const payMonth = rows.find((r) => r.month === paying);
  return (
    <div className="m-recon" role="table" aria-label="Reconciliation">
      <div className="m-recon__row -head" role="row">
        <span role="columnheader">Month</span>
        <span role="columnheader">Statements</span>
        <span role="columnheader">Locked total</span>
        <span role="columnheader">Paid out</span>
        <span role="columnheader">Difference</span>
      </div>
      {rows.map((r) => (
        <div className="m-recon__group" key={r.month} data-recon-month={r.month}>
          <div className="m-recon__row" role="row">
            <span role="cell" className="m-recon__month">
              <button
                type="button"
                className="m-recon__toggle"
                aria-expanded={open === r.month}
                aria-controls={'recon-' + r.month}
                onClick={() => setOpen(open === r.month ? null : r.month)}
              >
                <Icon name="i-chev" />
                {r.label}
              </button>
            </span>
            <span role="cell" data-label="Statements">
              {r.statements}
            </span>
            <span role="cell" data-label="Locked total" className="a-amount">
              {moneyText(r.locked)}
            </span>
            <span role="cell" data-label="Paid out" className="a-amount">
              {moneyText(r.paidNow)}
            </span>
            <span
              role="cell"
              data-label="Difference"
              className={'a-amount m-recon__diff' + (r.diff ? ' -open' : '')}
              data-recon-diff
            >
              {moneyText(r.diff)}
            </span>
          </div>
          {open === r.month ? (
            <div className="m-recon__drill" id={'recon-' + r.month}>
              {r.unpaid.length ? (
                <>
                  <p className="m-recon__lead">
                    {r.unpaid.length +
                      ' locked ' +
                      (r.unpaid.length === 1 ? 'statement is' : 'statements are') +
                      ' not paid yet. Together they make up the ' +
                      moneyText(r.diff) +
                      ' difference.'}
                  </p>
                  <ul className="m-recon__items">
                    {r.unpaid.map((u) => (
                      <li key={u.id} className="m-recon__item">
                        <span>
                          {u.creator}
                          <small>{u.brand + ', locked ' + u.lockedOn}</small>
                        </span>
                        <span className="a-status -locked">Unpaid</span>
                        <span className="a-amount">{moneyText(u.total)}</span>
                      </li>
                    ))}
                    <li className="m-recon__item -total">
                      <span>Unpaid total</span>
                      <span />
                      <span className="a-amount" data-recon-unpaid>
                        {moneyText(r.unpaid.reduce((a, u) => a + u.total, 0))}
                      </span>
                    </li>
                  </ul>
                  <button className="a-button -primary -sm" type="button" onClick={() => setPaying(r.month)}>
                    {'Mark ' + r.unpaid.length + ' as paid'}
                  </button>
                </>
              ) : (
                <p className="m-recon__lead">Every locked statement this month is paid. Nothing to reconcile.</p>
              )}
            </div>
          ) : null}
        </div>
      ))}
      <PayDialog
        open={!!payMonth}
        onClose={() => setPaying(null)}
        count={payMonth?.unpaid.length ?? 0}
        total={payMonth ? payMonth.unpaid.reduce((a, u) => a + u.total, 0) : null}
        onPaid={(f) => {
          if (!payMonth) return;
          const total = payMonth.unpaid.reduce((a, u) => a + u.total, 0);
          addBatch(
            {
              date: shortDate(f.date),
              month: payMonth.month,
              statements: payMonth.unpaid.length,
              total: Math.round(total * 100) / 100,
              method: f.method,
              reference: f.reference,
            },
            payMonth.unpaid.map((u) => recKey(payMonth.month, u.creator, u.brand)),
          );
          setPaying(null);
          toast(payMonth.unpaid.length + ' statements marked as paid.');
        }}
      />
    </div>
  );
}

/** Payout batches: date, statements, total, method, reference */
export function PayoutBatches() {
  const { batches } = usePayouts();
  return (
    <div className="m-recon m-batches" role="table" aria-label="Payout batches">
      <div className="m-recon__row -head" role="row">
        <span role="columnheader">Paid on</span>
        <span role="columnheader">Statements</span>
        <span role="columnheader">Total</span>
        <span role="columnheader">Method</span>
        <span role="columnheader">Reference</span>
      </div>
      {batches.map((b) => (
        <div className="m-recon__row" role="row" key={b.reference + b.date}>
          <span role="cell" className="m-recon__month">
            {b.date}
            <small>
              {'For ' +
                ['August', 'September', 'October', 'November', 'December'][Number(b.month.slice(5)) - 8] +
                ' statements'}
            </small>
          </span>
          <span role="cell" data-label="Statements">
            {b.statements}
          </span>
          <span role="cell" data-label="Total" className="a-amount">
            {moneyText(b.total)}
          </span>
          <span role="cell" data-label="Method">
            <span className="a-status -paid">{b.method}</span>
          </span>
          <span role="cell" data-label="Reference" className="u-mono">
            {b.reference}
          </span>
        </div>
      ))}
    </div>
  );
}
