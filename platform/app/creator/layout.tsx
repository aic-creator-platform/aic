/* AIC Creator Platform: the creator screens, with the creator chrome (sidebar from 1025, top bar, and the bottom
   tab bar at 390) and the toast region. */
import type { Viewport } from 'next';
import { CreatorChrome } from '@/components/chrome/CreatorChrome';
import { ChromeProvider } from '@/components/providers/ChromeProvider';
import { ToastRegion } from '@/components/providers/ToastProvider';
import { SessionProvider } from '@/components/session/SessionProvider';
import { getCreatorChrome } from '@/lib/data';
import { accountOf } from '@/lib/server/me';
import { requireArea } from '@/lib/server/viewer';

export const viewport: Viewport = { themeColor: '#0A1033' };

export default async function CreatorLayout({ children }: { children: React.ReactNode }) {
  const v = await requireArea('creator');
  const me = await accountOf(v);
  const chrome = await getCreatorChrome(v.creatorId ?? '');
  return (
    <SessionProvider me={me}>
      <ChromeProvider>
        <CreatorChrome chrome={chrome} />
        {children}
        <ToastRegion app />
      </ChromeProvider>
    </SessionProvider>
  );
}
