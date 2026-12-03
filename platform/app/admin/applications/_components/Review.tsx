'use client';
/* AIC Creator Platform: reviewing an application. Review opens the panel filled from its row; Approve and Decline
   (after its own confirm) change the row's pill, take the Review button away, and put focus on the row's name. */
import { useState } from 'react';
import { useToast } from '@/components/providers/ToastProvider';
import { placeNames } from '@/components/table/cells';
import { useTableBox, type RowAction } from '@/components/table/TableBox';
import { Dialog, DialogClose, DialogX } from '@/components/ui/Dialog';

export function Review({ first }: { first: string }) {
  const box = useTableBox()!;
  const toast = useToast();
  const [declining, setDeclining] = useState<RowAction | null>(null);
  const reviewing = box.action?.label === 'Review' ? box.action : null;
  const shown = reviewing ?? declining;
  const name = shown?.row.Creator ?? first;

  function decide(a: RowAction, status: 'Approved' | 'Declined') {
    box.patch([a.key], { Status: status, __noAction: '1', __decided: '1' });
    box.setFocusRow(a.key);
  }

  return (
    <>
      <Dialog
        className="m-dialog"
        id="review"
        aria-labelledby="review-title"
        open={!!reviewing}
        onClose={() => box.setAction(null)}
        initialFocus="native"
      >
        <div className="m-dialog__head">
          <h2 className="m-dialog__title" id="review-title">
            {name}
          </h2>
          <DialogX />
        </div>
        <div className="m-dialog__body m-review">
          <dl className="m-kv">
            <div className="m-kv__row">
              <dt>Social accounts</dt>
              <dd>{shown?.row['Social accounts'] ?? ''}</dd>
            </div>
            <div className="m-kv__row">
              <dt>Placements</dt>
              <dd>{shown ? placeNames(shown.row.Placements).join(', ') : ''}</dd>
            </div>
          </dl>
          <p className="a-field__label">Anything else?</p>
          <blockquote>{shown ? (shown.row['Anything else?'] ?? '').replace(/^"+|"+$/g, '') : ''}</blockquote>
        </div>
        <div className="m-dialog__foot">
          <button
            className="a-button -secondary"
            type="button"
            onClick={() => {
              setDeclining(reviewing);
              box.setAction(null);
            }}
          >
            Decline
          </button>
          <button
            className="a-button -primary"
            type="button"
            onClick={() => {
              if (!reviewing) return;
              box.setAction(null);
              decide(reviewing, 'Approved');
              toast(reviewing.row.Creator + ' is approved.');
            }}
          >
            Approve
          </button>
        </div>
      </Dialog>
      <Dialog
        className="m-dialog"
        id="decline"
        aria-labelledby="decline-title"
        open={!!declining}
        onClose={() => setDeclining(null)}
        initialFocus="native"
        returnFocus={() => declining?.opener ?? null}
      >
        <div className="m-dialog__head">
          <h2 className="m-dialog__title" id="decline-title">
            {'Decline ' + name + "'s application?"}
          </h2>
          <DialogX />
        </div>
        <div className="m-dialog__foot">
          <DialogClose className="a-button -secondary">Cancel</DialogClose>
          <button
            className="a-button -danger"
            type="button"
            onClick={() => {
              if (!declining) return;
              setDeclining(null);
              decide(declining, 'Declined');
            }}
          >
            Decline
          </button>
        </div>
      </Dialog>
    </>
  );
}
