/* AIC Creator Platform: the brand screens, with the brand chrome (sidebar, top bar with search, date range,
   notifications and account, the admin-view banner) and the toast region. */
import type { Viewport } from 'next';
import { STANDIN } from '@/lib/routes';
import { BrandChrome, brandRanges } from '@/components/chrome/BrandChrome';
import { ChromeProvider } from '@/components/providers/ChromeProvider';
import { DateRangeProvider } from '@/components/providers/DateRangeProvider';
import { ToastRegion } from '@/components/providers/ToastProvider';
import { getBrandChrome, getSearchIndex } from '@/lib/data';

export const viewport: Viewport = { themeColor: '#0A1033' };

export default async function BrandLayout({ children }: { children: React.ReactNode }) {
  const search = await getSearchIndex('brand');
  const chrome = await getBrandChrome(STANDIN.brandId);
  return (
    <ChromeProvider>
      <DateRangeProvider ranges={brandRanges(chrome)}>
        <BrandChrome search={search} chrome={chrome} />
        {children}
        <ToastRegion app />
      </DateRangeProvider>
    </ChromeProvider>
  );
}
