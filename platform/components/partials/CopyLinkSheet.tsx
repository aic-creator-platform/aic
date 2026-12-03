'use client';
/* AIC Creator Platform: the creator's Copy a link sheet: the live campaign's links, one per placement. Copies are
   said in the sheet's own status line (the toast would sit behind the sheet). */
import { useState } from 'react';
import { DialogX } from '@/components/ui/Dialog';
import { ModalDialog } from '@/components/ui/Dialogs';
import type { PlacementKind } from '@/lib/types';
import { LinkRow } from './LinkRow';

export function CopyLinkSheet({ sub, links }: { sub: string; links: { placement: PlacementKind; url: string }[] }) {
  const [status, setStatus] = useState('');
  return (
    <ModalDialog className="m-linkSheet" id="copy-link" aria-labelledby="sheet-title" initialFocus="native" lockScroll>
      <div className="m-linkSheet__head">
        <h2 className="m-linkSheet__title" id="sheet-title">
          Copy a link
        </h2>
        <DialogX />
      </div>
      <p className="m-linkSheet__sub">{sub}</p>
      <ul className="m-linkSheet__list">
        {links.map((l) => (
          <LinkRow key={l.placement} placement={l.placement} url={l.url} announce={setStatus} />
        ))}
      </ul>
      <p className="m-linkSheet__status" role="status" aria-live="polite">
        {status}
      </p>
    </ModalDialog>
  );
}
