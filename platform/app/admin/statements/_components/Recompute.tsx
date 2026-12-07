'use client';
/* AIC Creator Platform: work the open and final statements out again now, for the months the daily job covers (last
   month and this one), instead of waiting for the next run. Approved, locked and paid statements keep their
   figures; the toast says how many changed. */
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useToast } from '@/components/providers/ToastProvider';
import { send } from '@/lib/actions';
import { recomputeMonth } from '@/lib/actions/forms';

export function Recompute({ months }: { months: string[] }) {
  const toast = useToast();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return (
    <button
      className="a-button -ghost"
      type="button"
      disabled={busy}
      onClick={async () => {
        setBusy(true);
        let n = 0;
        for (const month of months) {
          const answer = await send(recomputeMonth, { month });
          if (!answer.ok) {
            setBusy(false);
            toast(answer.error);
            return;
          }
          n += answer.statements;
        }
        setBusy(false);
        toast(n + (n === 1 ? ' statement' : ' statements') + ' worked out again.');
        router.refresh();
      }}
    >
      {busy ? 'Working out' : 'Recompute now'}
    </button>
  );
}
