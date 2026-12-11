'use client';
/* AIC Creator Platform: Export for finance: asks the server for the chosen month's finance CSV (approved, locked and
   paid statements with their payout details, formula-safe), downloads it and closes the dialog. A refusal shows in
   the toast. */
import { useState } from 'react';
import { useToast } from '@/components/providers/ToastProvider';
import { useDialogs } from '@/components/ui/Dialogs';
import { Icon } from '@/components/ui/Icon';
import { send } from '@/lib/actions';
import { exportFinanceCsv } from '@/lib/actions/forms';
import { downloadText } from '@/lib/client/files';

export function FinanceExport({ select }: { select: string }) {
  const { close } = useDialogs();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  return (
    <button
      className="a-button -primary"
      type="button"
      disabled={busy}
      onClick={async () => {
        // the month field's value lives in its hidden input (the custom dropdown)
        const month = document.querySelector<HTMLInputElement>('input[name="' + select + '"]')?.value ?? '';
        setBusy(true);
        const answer = await send(exportFinanceCsv, { month });
        setBusy(false);
        if (!answer.ok) {
          toast(answer.error);
          return;
        }
        downloadText(answer.csv, answer.filename);
        close();
      }}
    >
      <Icon name="i-download" />
      Export CSV
    </button>
  );
}
