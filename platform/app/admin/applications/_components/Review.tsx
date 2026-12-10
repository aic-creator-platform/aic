'use client';
/* AIC Creator Platform: reviewing an application. Review opens the panel filled from its row (and marks a new
   application Under review); Approve and Decline (after its own confirm) are saved on the server first (by the
   row's hidden Id), then change the row's pill, take the Review button away, and put focus on the row's name.
   Approving emails the creator a link to set up their account, and shows it for the admin to copy and send. */
import { useEffect, useState } from 'react';
import { useToast } from '@/components/providers/ToastProvider';
import { placeNames } from '@/components/table/cells';
import { useTableBox, type RowAction } from '@/components/table/TableBox';
import { InviteLinkDialog } from '@/components/partials/InviteLinkDialog';
import { Dialog, DialogClose, DialogX } from '@/components/ui/Dialog';
import { send, submit } from '@/lib/actions';
import { approveApplication, declineApplication, reviewApplication } from '@/lib/actions/forms';

export function Review({ first }: { first: string }) {
  const box = useTableBox()!;
  const toast = useToast();
  const [declining, setDeclining] = useState<RowAction | null>(null);
  const reviewing = box.action?.label === 'Review' ? box.action : null;
  const shown = reviewing ?? declining;
  const name = shown?.row.Creator ?? first;

  const [busy, setBusy] = useState(false);
  const [link, setLink] = useState<{ name: string; url: string } | null>(null);

  // opening a New application marks it Under review, here and on the server
  useEffect(() => {
    if (!reviewing || reviewing.row.Status !== 'New' || !reviewing.row.Id) return;
    const key = reviewing.key;
    void submit(reviewApplication, { id: reviewing.row.Id }).then((ok) => {
      // only while it still says New: an Approve or Decline in the meantime wins
      if (ok && box.statusOf(key) === 'New') box.patch([key], { Status: 'Under review' });
    });
  }, [reviewing, box]);

  async function decide(a: RowAction, status: 'Approved' | 'Declined'): Promise<boolean> {
    setBusy(true);
    const answer = await send(status === 'Approved' ? approveApplication : declineApplication, { id: a.row.Id ?? '' });
    setBusy(false);
    if (!answer.ok) {
      toast(answer.error);
      return false;
    }
    if ('url' in answer && answer.url) setLink({ name: a.row.Creator ?? 'them', url: answer.url as string });
    // an approved row keeps its "Copy invite link" button; a declined one has no action left
    box.patch([a.key], { Status: status, __noAction: status === 'Declined' ? '1' : '', __decided: '1' });
    box.setFocusRow(a.key);
    return true;
  }

  return (
    <>
      <InviteLinkDialog name={link?.name ?? ''} url={link?.url ?? null} onClose={() => setLink(null)} />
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
            disabled={busy}
            onClick={async () => {
              if (!reviewing) return;
              const a = reviewing;
              if (!(await decide(a, 'Approved'))) return;
              box.setAction(null);
              toast(a.row.Creator + ' is approved.');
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
            disabled={busy}
            onClick={async () => {
              if (!declining) return;
              const a = declining;
              if (await decide(a, 'Declined')) setDeclining(null);
            }}
          >
            Decline
          </button>
        </div>
      </Dialog>
    </>
  );
}
