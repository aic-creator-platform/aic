/* AIC Creator Platform: the admin screens, with the admin chrome (sidebar and brand switcher, top bar with search,
   notifications and account) and the toast region. */
import type { Viewport } from 'next';
import { AdminChrome } from '@/components/chrome/AdminChrome';
import { ChromeProvider } from '@/components/providers/ChromeProvider';
import { ToastRegion } from '@/components/providers/ToastProvider';
import { SessionProvider } from '@/components/session/SessionProvider';
import { getAdminChrome, getSearchIndex } from '@/lib/data';
import { accountOf } from '@/lib/server/me';
import { requireArea } from '@/lib/server/viewer';

export const viewport: Viewport = { themeColor: '#0A1033' };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const me = await accountOf(await requireArea('admin'));
  const search = await getSearchIndex('admin');
  const chrome = await getAdminChrome();
  return (
    <SessionProvider me={me}>
      <ChromeProvider>
        <AdminChrome search={search} chrome={chrome} />
        {children}
        <ToastRegion app />
      </ChromeProvider>
    </SessionProvider>
  );
}
