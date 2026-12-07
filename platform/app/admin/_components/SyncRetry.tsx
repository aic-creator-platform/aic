'use client';
/* AIC Creator Platform: Retry now for one brand's failed Amazon sync, on the admin screens. It queues a sync through
   the retrySync action (the scheduler runs it within minutes) and the toast says what the server answered: queued,
   or why not (rate limit, the brand must reconnect first). */
import { useState, type ReactNode } from 'react';
import { useToast } from '@/components/providers/ToastProvider';
import { send } from '@/lib/actions';
import { retrySync } from '@/lib/actions/forms';
import { cx } from '@/lib/cx';

export function SyncRetry({
  brandId,
  className,
  children,
}: {
  brandId: string;
  className?: string;
  children: ReactNode;
}) {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  return (
    <button
      type="button"
      className={cx(className, busy && 'is-syncing')}
      disabled={busy}
      onClick={async () => {
        setBusy(true);
        const answer = await send(retrySync, { brand_id: brandId });
        setBusy(false);
        toast(answer.ok ? 'Sync queued. Figures update in a few minutes.' : answer.error);
      }}
    >
      {busy ? 'Syncing' : children}
    </button>
  );
}
