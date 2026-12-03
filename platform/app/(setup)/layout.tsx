/* AIC Creator Platform: the campaign invite and the brand and creator onboarding, on the bare chrome (a quiet bar with the wordmark) and the toast region. */
import type { Viewport } from 'next';
import { BareHeader } from '@/components/chrome/BareHeader';
import { ToastRegion } from '@/components/providers/ToastProvider';

export const viewport: Viewport = { themeColor: '#060A1F' };

export default function BareLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <BareHeader />
      {children}
      <ToastRegion />
    </>
  );
}
