'use client';
/* AIC Creator Platform: one API key: Reveal shows it, Copy puts it on the clipboard, Revoke asks first (the
   revoke-key dialog) and the row leaves once it is revoked. */
import { useState } from 'react';
import { useToast } from '@/components/providers/ToastProvider';
import { DialogOpen, useDialogDone } from '@/components/ui/Dialogs';
import { copyText } from '@/lib/client/files';
import { COPY_FAIL } from '@/lib/hooks/useCopyToClipboard';

export function KeyRow({ name, value, meta }: { name: string; value: string; meta: string }) {
  const [shown, setShown] = useState(false);
  const toast = useToast();
  const revoked = useDialogDone('revoke-key', value);
  return (
    <div className="m-keyRow" hidden={revoked}>
      <p className="m-keyRow__name">
        {name}
        <small>{meta}</small>
      </p>
      <p>
        <code className="m-keyRow__val">{shown ? value : 'aic_live_••••' + value.slice(-4)}</code>
      </p>
      <div className="m-keyRow__acts">
        <button
          className="a-button -secondary -sm"
          type="button"
          aria-pressed={shown ? 'true' : 'false'}
          onClick={() => setShown(!shown)}
        >
          {shown ? 'Hide' : 'Reveal'}
          <span className="sr-only">{' ' + name}</span>
        </button>
        <button
          className="a-button -secondary -sm"
          type="button"
          onClick={async () => toast((await copyText(value)) ? 'Copied' : COPY_FAIL)}
        >
          Copy<span className="sr-only">{' ' + name}</span>
        </button>
        <DialogOpen dialog="revoke-key" subject={value} className="a-button -secondary -sm">
          Revoke<span className="sr-only">{' ' + name}</span>
        </DialogOpen>
      </div>
    </div>
  );
}
