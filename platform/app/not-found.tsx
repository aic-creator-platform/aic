/* AIC Creator Platform: the 404, with the public header and footer. */
import type { Metadata, Viewport } from 'next';
import { PublicFooter } from '@/components/chrome/PublicFooter';
import { PublicHeader } from '@/components/chrome/PublicHeader';
import { Icon } from '@/components/ui/Icon';
import { getHomeShowcase } from '@/lib/data';

export const metadata: Metadata = {
  title: "This page doesn't exist: AIC Creator Platform",
  description: 'The link may be wrong, or the page has moved.',
  robots: { index: false },
  openGraph: { type: 'website', siteName: 'AIC Creator Platform', locale: 'en_US' },
};

export const viewport: Viewport = { themeColor: '#060A1F' };

export default async function NotFound() {
  const { sale } = await getHomeShowcase();
  return (
    <>
      <PublicHeader sale={sale} />
      <main id="main" tabIndex={-1}>
        <div className="t-public u-onNavy">
          <div className="u-container o-notFound">
            <h1 className="o-formPage__title">This page doesn&apos;t exist</h1>
            <p className="u-lead">The link may be wrong, or the page has moved.</p>
            <div className="o-notFound__acts">
              {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- plain anchor on purpose: every route loads in full (Home's load sequence runs from the head script) */}
              <a className="a-button -primary" href="/">
                Back to home
                <Icon name="i-arrow" className="a-svg a-button__arrow" />
              </a>
            </div>
          </div>
        </div>
      </main>
      <PublicFooter />
    </>
  );
}
