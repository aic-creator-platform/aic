/* AIC Creator Platform: the brand screens, with the brand chrome (sidebar, top bar with search, date range,
   notifications and account, the admin-view banner) and the toast region. */
import type { Viewport } from 'next';
import { BrandChrome, brandRanges } from '@/components/chrome/BrandChrome';
import { ChromeProvider } from '@/components/providers/ChromeProvider';
import { DateRangeProvider } from '@/components/providers/DateRangeProvider';
import { ToastRegion } from '@/components/providers/ToastProvider';
import { SessionProvider } from '@/components/session/SessionProvider';
import { getBrandChrome, getSearchIndex } from '@/lib/data';
import { accountOf } from '@/lib/server/me';
import { notFound } from 'next/navigation';
import { activeBrandId, requireArea } from '@/lib/server/viewer';

export const viewport: Viewport = { themeColor: '#0A1033' };

export default async function BrandLayout({ children }: { children: React.ReactNode }) {
  const v = await requireArea('brand');
  const me = await accountOf(v);
  // the viewer's own brand (or the one an admin opened), never one named by the URL
  const brandId = await activeBrandId(v);
  if (!brandId) notFound();
  const search = await getSearchIndex('brand');
  const chrome = await getBrandChrome(brandId);
  return (
    <SessionProvider me={me}>
      <ChromeProvider>
        <DateRangeProvider ranges={brandRanges(chrome)}>
          <BrandChrome search={search} chrome={chrome} />
          {children}
          <ToastRegion app />
        </DateRangeProvider>
      </ChromeProvider>
    </SessionProvider>
  );
}
