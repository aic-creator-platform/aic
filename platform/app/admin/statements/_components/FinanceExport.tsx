'use client';
/* AIC Creator Platform: Export for finance: closes its dialog and downloads the month's statements as shown. */
import { ExportCsvButton } from '@/components/table/TableBox';
import { useDialogs } from '@/components/ui/Dialogs';
import { Icon } from '@/components/ui/Icon';

export function FinanceExport() {
  const { close } = useDialogs();
  return (
    <ExportCsvButton name="aic-statements-for-finance" className="a-button -primary" onClick={close}>
      <Icon name="i-download" />
      Export CSV
    </ExportCsvButton>
  );
}
