/* AIC Creator Platform: Revoke this key? (brand settings, admin settings). */
import { revokeApiKey } from '@/lib/actions/forms';
import { DialogClose, DialogX } from '@/components/ui/Dialog';
import { DialogConfirm, ModalDialog } from '@/components/ui/Dialogs';

export function DialogRevoke() {
  return (
    <ModalDialog className="m-dialog" id="revoke-key" aria-labelledby="revoke-title">
      <div className="m-dialog__head">
        <h2 className="m-dialog__title" id="revoke-title">
          Revoke this key?
        </h2>
        <DialogX />
      </div>
      <div className="m-dialog__body">
        <p>Anything using it stops working straight away.</p>
      </div>
      <div className="m-dialog__foot">
        <DialogClose className="a-button -secondary">Cancel</DialogClose>
        <DialogConfirm className="a-button -danger" dialog="revoke-key" action={revokeApiKey}>
          Revoke key
        </DialogConfirm>
      </div>
    </ModalDialog>
  );
}
