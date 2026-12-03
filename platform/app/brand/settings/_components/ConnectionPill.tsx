'use client';
/* AIC Creator Platform: the Amazon Ads connection pill; once Disconnect is confirmed it says Not connected
   (copy.md: Not connected is amber). */
import { useDialogDone } from '@/components/ui/Dialogs';

export function ConnectionPill() {
  return useDialogDone('disconnect') ? (
    <span className="a-status -settling">Not connected</span>
  ) : (
    <span className="a-status -final">Connected</span>
  );
}
