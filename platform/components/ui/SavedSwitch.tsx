'use client';
/* AIC Creator Platform: a switch whose only answer is "Saved" in the toast (copy.md shared toasts). The report,
   alert and Discord switches have no stored setting yet; stage 13 gives them an action. */
import type { ReactNode } from 'react';
import { useToast } from '@/components/providers/ToastProvider';

export function SavedSwitch({ defaultChecked = false, children }: { defaultChecked?: boolean; children: ReactNode }) {
  const toast = useToast();
  return (
    <label className="a-switch">
      <input type="checkbox" role="switch" defaultChecked={defaultChecked} onChange={() => toast('Saved')} />
      {children}
    </label>
  );
}
