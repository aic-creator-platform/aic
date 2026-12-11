'use client';
/* AIC Creator Platform: a one-person setup link for the admin to send themselves (the approval email can only reach
   addresses the mail service accepts). The link is shown with a Copy button. */
import { useId, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { useToast } from '@/components/providers/ToastProvider';
import { Dialog, DialogClose, DialogX } from '@/components/ui/Dialog';
import { copyText } from '@/lib/client/files';

export function InviteLinkDialog({
  name,
  url,
  replaced,
  onClose,
}: {
  name: string;
  /** the link, or null while closed */
  url: string | null;
  /** a new link was made, so one sent earlier stopped working */
  replaced?: boolean;
  onClose: () => void;
}) {
  const toast = useToast();
  // one per row, so each needs its own ids
  const ids = useId();
  // drawn at the page's top level: it often opens as the dialog that asked for it closes
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  if (!mounted) return null;
  return createPortal(
    <Dialog className="m-dialog m-inviteLink" aria-labelledby={ids + 't'} open={!!url} onClose={onClose}>
      <div className="m-dialog__head">
        <h2 className="m-dialog__title" id={ids + 't'}>
          {'Invite link for ' + name}
        </h2>
        <DialogX />
      </div>
      <div className="m-dialog__body">
        <p>
          {'Send this to ' + name + ' so they can set up their account. It works once and lasts 7 days.'}
          {replaced
            ? ' Links sent to them before have stopped working.'
            : ' We’ve also emailed it, though email only reaches addresses the mail service accepts for now.'}
        </p>
        <div className="a-field">
          <label className="a-field__label" htmlFor={ids + 'u'}>
            Link
          </label>
          <input className="a-input" id={ids + 'u'} readOnly value={url ?? ''} onFocus={(e) => e.target.select()} />
        </div>
      </div>
      <div className="m-dialog__foot">
        <DialogClose className="a-button -secondary">Done</DialogClose>
        <button
          className="a-button -primary"
          type="button"
          onClick={async () =>
            toast((await copyText(url ?? '')) ? 'Invite link copied' : 'Couldn’t copy. Select the link and copy it.')
          }
        >
          Copy invite link
        </button>
      </div>
    </Dialog>,
    document.body,
  );
}
