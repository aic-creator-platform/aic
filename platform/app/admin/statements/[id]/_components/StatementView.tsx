'use client';
/* AIC Creator Platform: one creator's statement, with the same brand's statements still settling as more tabs. On a
   statement that isn't locked an admin can add adjustments, approve it (once its month is final), send it back to
   review, and lock it once its month is ready. Each goes through its server action (lib/actions/money.ts); the toast
   says what happened or why not, and the page reloads its figures. The breadcrumb's month follows the tab. */
import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { StatementSheet } from '@/components/partials/Statement';
import { useToast } from '@/components/providers/ToastProvider';
import { DialogX } from '@/components/ui/Dialog';
import { DialogOpen, Dialogs, ModalDialog, useDialogs } from '@/components/ui/Dialogs';
import { Icon } from '@/components/ui/Icon';
import { Tab, TabPanel, Tabs, useTabs } from '@/components/ui/Tabs';
import { fieldsOf, send } from '@/lib/actions';
import { addAdjustment, approveStatements, lockStatements, unapproveStatement } from '@/lib/actions/forms';
import { MONTHS, monthName } from '@/lib/format';
import type { AdminStatementDoc } from '@/lib/data/admin';

const REFUND_NOTE =
  "Amazon Attribution reports purchases and sales but not returns, so record refunds here as adjustments. They show clearly on the creator's statement.";
const panelId = (month: string) =>
  'p-' + MONTHS[Number(month.split('-')[1]) - 1].toLowerCase() + '-' + month.slice(0, 4);

const STAGE: Record<string, { label: string; tone: 'settling' | 'final' }> = {
  open: { label: 'Settling', tone: 'settling' },
  final: { label: 'Final', tone: 'final' },
  approved: { label: 'Approved', tone: 'final' },
};

/** where a statement stands, in one line under its status */
function stageNote(d: AdminStatementDoc): string {
  if (d.state === 'open') return 'Final after ' + d.finalAfter;
  if (d.changed) return 'Figures changed since approval: send back to review';
  return d.lockReady ? 'Ready to lock' : 'Ready to lock after ' + d.lockAfter;
}

function CrumbMonth() {
  const { selected } = useTabs();
  return <span aria-current="page">{monthName(selected)}</span>;
}

/** the toast and a reload after an action; true when it answered OK */
function useRun() {
  const toast = useToast();
  const router = useRouter();
  return async (answer: { ok: true; message: string } | { ok: false; error: string }) => {
    toast(answer.ok ? answer.message : answer.error);
    if (answer.ok) router.refresh();
    return answer.ok;
  };
}

function AdjustmentForm({ docs }: { docs: AdminStatementDoc[] }) {
  const { close } = useDialogs();
  const { selected } = useTabs();
  const run = useRun();
  const doc = docs.find((d) => d.month === selected) ?? docs[0];
  /* one id per form: a double submit answers with the first adjustment instead of adding a second */
  const [requestId, setRequestId] = useState(() => crypto.randomUUID());
  const [busy, setBusy] = useState(false);
  const add = async (e: FormEvent<HTMLButtonElement>) => {
    const f = e.currentTarget.form!;
    const amtEl = f.elements.namedItem('amount') as HTMLInputElement;
    if (!amtEl.value.trim()) {
      amtEl.focus();
      return;
    }
    setBusy(true);
    const ok = await run(await send(addAdjustment, fieldsOf(f)));
    setBusy(false);
    if (!ok) return;
    close();
    f.reset();
    setRequestId(crypto.randomUUID());
  };
  return (
    <form method="dialog" noValidate>
      <input type="hidden" name="statement_id" value={doc?.id ?? ''} />
      <input type="hidden" name="request_id" value={requestId} />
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
            <input
              className="a-input"
              id="adj-amt"
              name="amount"
              type="text"
              inputMode="decimal"
              aria-describedby="adj-amt-help"
            />
          </span>
          <p className="a-field__help" id="adj-amt-help">
            For Other, a minus takes it off the total.
          </p>
        </div>
        <div className="a-field">
          <label className="a-field__label" htmlFor="adj-note">
            Note for the creator
          </label>
          <input
            className="a-input"
            id="adj-note"
            name="note"
            type="text"
            required
            maxLength={200}
            aria-describedby="adj-note-help"
          />
          <p className="a-field__help" id="adj-note-help">
            Shown on their statement.
          </p>
        </div>
      </div>
      <div className="m-dialog__foot">
        <button className="a-button -primary" type="button" disabled={busy} onClick={add}>
          Add to statement
        </button>
      </div>
    </form>
  );
}

/** Approve (or send back to review) and Lock, for one statement that isn't locked yet */
function Actions({ d }: { d: AdminStatementDoc }) {
  const run = useRun();
  const [busy, setBusy] = useState(false);
  const act = async (go: () => Promise<{ ok: true; message: string } | { ok: false; error: string }>) => {
    setBusy(true);
    await run(await go());
    setBusy(false);
  };
  const approved = d.state === 'approved';
  const canLock = approved && d.lockReady && !d.changed;
  return (
    <div className="m-sheet__acts">
      <span className="u-meta">{stageNote(d)}</span>
      <DialogOpen dialog="add-adjustment" className="a-button -secondary">
        Add adjustment
      </DialogOpen>
      {approved ? (
        <button
          className="a-button -secondary"
          type="button"
          disabled={busy}
          onClick={() => act(() => send(unapproveStatement, { statement_id: d.id }))}
        >
          Send back to review
        </button>
      ) : (
        <button
          className="a-button -secondary"
          type="button"
          disabled={busy}
          onClick={() => act(() => send(approveStatements, { ids: d.id }))}
        >
          Approve payout
        </button>
      )}
      <button
        className="a-button -primary"
        type="button"
        disabled={busy || !canLock}
        aria-describedby={canLock ? undefined : 'lock-why-' + d.id}
        onClick={() => act(() => send(lockStatements, { ids: d.id }))}
      >
        <Icon name="i-lock" />
        Lock statement
      </button>
      {canLock ? null : (
        <span className="sr-only" id={'lock-why-' + d.id}>
          {approved ? stageNote(d) : 'Approve it first. ' + stageNote(d)}
        </span>
      )}
    </div>
  );
}

export function StatementView({
  docs,
  crumbs,
}: {
  docs: AdminStatementDoc[];
  crumbs: { statements: string; creator: string; creatorName: string };
}) {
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
              return (
                <TabPanel key={d.id} className="m-tabPanel" id={panelId(d.month)} tab={d.month}>
                  <StatementSheet
                    doc={d}
                    label={label}
                    refundNote={REFUND_NOTE}
                    stage={{ ...STAGE[d.state], note: stageNote(d) }}
                  />
                  <Actions d={d} />
                </TabPanel>
              );
            })}
          </div>
          <ModalDialog className="m-dialog" id="add-adjustment" aria-labelledby="adj-title">
            <AdjustmentForm docs={docs} />
          </ModalDialog>
        </div>
      </Tabs>
    </Dialogs>
  );
}
