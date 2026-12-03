/* AIC Creator Platform: the admin screens, with the admin chrome (sidebar and brand switcher, top bar with search,
   notifications and account) and the toast region. */
import type { Viewport } from 'next';
import { AdminChrome } from '@/components/chrome/AdminChrome';
import { ChromeProvider } from '@/components/providers/ChromeProvider';
import { ToastRegion } from '@/components/providers/ToastProvider';
import { getAdminChrome, getSearchIndex } from '@/lib/data';

export const viewport: Viewport = { themeColor: '#0A1033' };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const search = await getSearchIndex('admin');
  const chrome = await getAdminChrome();
  return (
    <ChromeProvider>
      <AdminChrome search={search} chrome={chrome} />
      {children}
      <ToastRegion app />
    </ChromeProvider>
  );
}
