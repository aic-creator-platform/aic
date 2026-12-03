'use client';
/* AIC Creator Platform: one creator's statement, with the month still settling as a second tab. On the settling
   month an admin can add adjustments (the total follows) and approve the payout; Lock waits for the lock date.
   The breadcrumb's month follows the tab. */
import { useState, type FormEvent } from 'react';
import { StatementSheet } from '@/components/partials/Statement';
import { useToast } from '@/components/providers/ToastProvider';
import { DialogX } from '@/components/ui/Dialog';
import { DialogOpen, Dialogs, ModalDialog, useDialogs } from '@/components/ui/Dialogs';
import { Icon } from '@/components/ui/Icon';
import { Tab, TabPanel, Tabs, useTabs } from '@/components/ui/Tabs';
import { fieldsOf, submit } from '@/lib/actions';
import { addAdjustment } from '@/lib/actions/forms';
import { MONTHS, monthName, moneyText } from '@/lib/format';
import type { StatementDoc } from '@/lib/types';

const REFUND_NOTE =
  "Amazon Attribution reports purchases and sales but not returns, so record refunds here as adjustments. They show clearly on the creator's statement.";
const panelId = (month: string) => 'p-' + MONTHS[Number(month.split('-')[1]) - 1].toLowerCase();

type Line = { label: string; amount: number };

function CrumbMonth() {
  const { selected } = useTabs();
  return <span aria-current="page">{monthName(selected)}</span>;
}

function AdjustmentForm({ onAdd }: { onAdd: (l: Line) => void }) {
  const { close } = useDialogs();
  const add = async (e: FormEvent<HTMLButtonElement>) => {
    const f = e.currentTarget.form!;
    const amtEl = f.elements.namedItem('amount') as HTMLInputElement;
    const amt = parseFloat((amtEl.value || '').replace(/[^0-9.]/g, ''));
    if (!amt) {
      amtEl.focus();
      return;
    }
    const refund = (f.elements.namedItem('adjustment_type') as RadioNodeList).value === 'refund';
    const note = (f.elements.namedItem('note') as HTMLInputElement).value.trim();
    if (!(await submit(addAdjustment, fieldsOf(f)))) return;
    onAdd({
      label: (refund ? 'Refund adjustment' : 'Adjustment') + (note ? ', ' + note : ''),
      amount: refund ? -amt : amt,
    });
    close();
    f.reset();
  };
  return (
    <form method="dialog" noValidate>
      <div className="m-dialog__head">
        <h2 className="m-dialog__title" id="adj-title">
          Add an adjustment
        </h2>
        <DialogX />
      </div>
      <div className="m-dialog__body">
        <fieldset className="a-field">
          <legend className="a-field__label">Type</legend>
          <div className="m-choices">
            <label className="m-choice">
              <input type="radio" name="adjustment_type" value="refund" defaultChecked />
              Refund, taken off the total
            </label>
            <label className="m-choice">
              <input type="radio" name="adjustment_type" value="other" />
              Other
            </label>
          </div>
        </fieldset>
        <div className="a-field">
          <label className="a-field__label" htmlFor="adj-amt">
            Amount
          </label>
          <span className="a-field__prefix">
            <span aria-hidden="true">$</span>
            <input className="a-input" id="adj-amt" name="amount" type="text" inputMode="decimal" />
          </span>
        </div>
        <div className="a-field">
          <label className="a-field__label" htmlFor="adj-note">
            Note for the creator
          </label>
          <input className="a-input" id="adj-note" name="note" type="text" aria-describedby="adj-note-help" />
          <p className="a-field__help" id="adj-note-help">
            Shown on their statement.
          </p>
        </div>
      </div>
      <div className="m-dialog__foot">
        <button className="a-button -primary" type="button" onClick={add}>
          Add to statement
        </button>
      </div>
    </form>
  );
}

export function StatementView({
  docs,
  crumbs,
}: {
  docs: StatementDoc[];
  crumbs: { statements: string; creator: string; creatorName: string };
}) {
  const toast = useToast();
  const [added, setAdded] = useState<Line[]>([]);
  const [approved, setApproved] = useState(false);
  const months = docs.map((d) => d.month);
  return (
    <Dialogs ids={['add-adjustment']}>
      <Tabs ids={months}>
        <div className="t-app t-docView">
          <div className="o-appCol">
            <nav className="m-crumbs" aria-label="Breadcrumb">
              <a href={crumbs.statements}>Statements and payouts</a>
              <Icon name="i-chev" />
              <a href={crumbs.creator}>{crumbs.creatorName}</a>
              <Icon name="i-chev" />
              <CrumbMonth />
            </nav>
            <h1 className="sr-only">Statement</h1>
            <div className="m-tabs -center" role="tablist" aria-label="Month">
              {docs.map((d) => (
                <Tab key={d.id} id={d.month} panel={panelId(d.month)} className="m-tabs__tab">
                  {monthName(d.month)}
                </Tab>
              ))}
            </div>
            {docs.map((d) => {
              const label = 'Statement, ' + d.creatorName + ', ' + monthName(d.month);
              if (d.status !== 'settling')
                return (
                  <TabPanel key={d.id} className="m-tabPanel" id={panelId(d.month)} tab={d.month}>
                    <StatementSheet doc={d} label={label} refundNote={REFUND_NOTE} />
                  </TabPanel>
                );
              const total = d.total + added.reduce((s, l) => s + l.amount, 0);
              return (
                <TabPanel key={d.id} className="m-tabPanel" id={panelId(d.month)} tab={d.month}>
                  {/* settling, so Lock waits */}
                  <StatementSheet doc={d} label={label} refundNote={REFUND_NOTE} added={added} total={total} />
                  <div className="m-sheet__acts">
                    <span className="u-meta">{'Ready to lock after ' + d.lockAfter}</span>
                    <DialogOpen dialog="add-adjustment" className="a-button -secondary">
                      Add adjustment
                    </DialogOpen>
                    <button
                      className="a-button -secondary"
                      type="button"
                      disabled={approved}
                      onClick={() => {
                        toast('Payout approved: ' + moneyText(total));
                        setApproved(true);
                      }}
                    >
                      Approve payout
                    </button>
                    <button className="a-button -primary" type="button" disabled aria-describedby="lock-why">
                      <Icon name="i-lock" />
                      Lock statement
                    </button>
                    <span className="sr-only" id="lock-why">
                      {'Ready to lock after ' + d.lockAfter}
                    </span>
                  </div>
                </TabPanel>
              );
            })}
          </div>
          <ModalDialog className="m-dialog" id="add-adjustment" aria-labelledby="adj-title">
            <AdjustmentForm onAdd={(l) => setAdded((a) => a.concat(l))} />
          </ModalDialog>
        </div>
      </Tabs>
    </Dialogs>
  );
}
