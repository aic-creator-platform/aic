/* AIC Creator Platform: Invite creators to a campaign (admin creators, a creator's detail, after Create campaign).
   The campaign, the creators to pick and the default rates come from getInviteDraft (lib/data/admin.ts). */
import { DialogX } from '@/components/ui/Dialog';
import { ModalDialog } from '@/components/ui/Dialogs';
import { getInviteDraft, listInviteLinks } from '@/lib/data';
import { InviteCreatorsForm } from './InviteCreatorsForm';

export async function DialogInviteCreators({ campaignId = 'winter-glow' }: { campaignId?: string }) {
  const [d, inviteLinks] = await Promise.all([getInviteDraft(campaignId), listInviteLinks(campaignId)]);
  return (
    <ModalDialog className="m-dialog -wide" id="invite-creators" aria-labelledby="ic-title">
      <InviteCreatorsForm
        draft={d}
        inviteLinks={inviteLinks}
        head={
          <div className="m-dialog__head">
            <h2 className="m-dialog__title" id="ic-title">
              {'Invite creators to ' + d.campaign}
            </h2>
            <DialogX />
          </div>
        }
      />
    </ModalDialog>
  );
}
