'use client';
/* AIC Creator Platform: one API key, shown by its name and prefix ("aic_live_3kF9••••"). The full key is shown once,
   when it's created (CreateKeyDialog), and never stored, so there's nothing to reveal or copy later (Varun, 7 Dec).
   Revoke asks first (the revoke-key dialog, which sends this key's id) and the row leaves once it is revoked. */
import { DialogOpen, useDialogDone } from '@/components/ui/Dialogs';

export function KeyRow({ id, name, prefix, meta }: { id: string; name: string; prefix: string; meta: string }) {
  const revoked = useDialogDone('revoke-key', id);
  return (
    <div className="m-keyRow" hidden={revoked}>
      <p className="m-keyRow__name">
        {name}
        <small>{meta}</small>
      </p>
      <p>
        <code className="m-keyRow__val">{prefix + '••••••••'}</code>
      </p>
      <div className="m-keyRow__acts">
        <DialogOpen dialog="revoke-key" subject={id} className="a-button -secondary -sm">
          Revoke<span className="sr-only">{' ' + name}</span>
        </DialogOpen>
      </div>
    </div>
  );
}
