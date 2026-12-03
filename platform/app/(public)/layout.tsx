/* AIC Creator Platform: the public pages (Home, Request access, Apply, Terms, Privacy) with the public header,
   its 390 menu, and the footer. */
import type { Viewport } from 'next';
import { PublicHeader } from '@/components/chrome/PublicHeader';
import { PublicFooter } from '@/components/chrome/PublicFooter';
import { getHomeShowcase } from '@/lib/data';

export const viewport: Viewport = { themeColor: '#060A1F' };

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const { sale } = await getHomeShowcase();
  return (
    <>
      <PublicHeader sale={sale} />
      {children}
      <PublicFooter />
    </>
  );
}
