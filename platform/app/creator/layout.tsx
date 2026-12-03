/* AIC Creator Platform: the creator screens, with the creator chrome (sidebar from 1025, top bar, and the bottom
   tab bar at 390) and the toast region. */
import type { Viewport } from 'next';
import { CreatorChrome } from '@/components/chrome/CreatorChrome';
import { ChromeProvider } from '@/components/providers/ChromeProvider';
import { ToastRegion } from '@/components/providers/ToastProvider';
import { getCreatorChrome } from '@/lib/data';
import { STANDIN } from '@/lib/routes';

export const viewport: Viewport = { themeColor: '#0A1033' };

export default async function CreatorLayout({ children }: { children: React.ReactNode }) {
  const chrome = await getCreatorChrome(STANDIN.creatorId);
  return (
    <ChromeProvider>
      <CreatorChrome chrome={chrome} />
      {children}
      <ToastRegion app />
    </ChromeProvider>
  );
}
