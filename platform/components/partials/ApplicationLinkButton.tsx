'use client';
/* AIC Creator Platform: "Copy invite link" on an approved application, or on someone invited (Users and roles), who has
   no account yet: a fresh link for the admin to send. */
import { useState } from 'react';
import { InviteLinkDialog } from '@/components/partials/InviteLinkDialog';
import { useToast } from '@/components/providers/ToastProvider';
import { send } from '@/lib/actions';
import { applicationLink, userInviteLink } from '@/lib/actions/forms';

export function ApplicationLinkButton({
  id,
  name,
  kind = 'application',
}: {
  id: string;
  name: string;
  /** an approved application's id, or a pending invite's (Users and roles) */
  kind?: 'application' | 'invite';
}) {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [url, setUrl] = useState<string | null>(null);
  return (
    <>
      <button
        className="a-button -secondary m-table__act"
        type="button"
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          const answer = await send(kind === 'invite' ? userInviteLink : applicationLink, { id });
          setBusy(false);
          if (!answer.ok) toast(answer.error);
          else if ('url' in answer) setUrl(answer.url as string);
        }}
      >
        Copy invite link
        <span className="sr-only">{' for ' + name}</span>
      </button>
      <InviteLinkDialog name={name} url={url} replaced onClose={() => setUrl(null)} />
    </>
  );
}
