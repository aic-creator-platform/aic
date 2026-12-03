'use client';
/* AIC Creator Platform: the bulk bar for picked creators: invite them, export them, or clear the selection. */
import { BulkCount, ClearSelection, ExportCsvButton, useTableBox } from '@/components/table/TableBox';
import { DialogOpen } from '@/components/ui/Dialogs';

export function CreatorsBulk() {
  const n = useTableBox()!.selected.size;
  return (
    <div className="m-bulk" hidden={n === 0} role="region" aria-label="Selected creators">
      <BulkCount count={n} />
      <DialogOpen dialog="invite-creators" className="a-button -onDark -sm">
        Invite to campaign
      </DialogOpen>
      <ExportCsvButton name="aic-creators-selected" className="a-button -secondary -sm">
        Export CSV
      </ExportCsvButton>
      <ClearSelection />
    </div>
  );
}
