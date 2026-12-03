import type { Metadata } from 'next';
import { preload } from 'react-dom';
import { srcSetFor } from '@/components/media/Img';
import { Money } from '@/components/ui/Money';
import { AskBand } from './_components/AskBand';
import { ForBrands } from './_components/ForBrands';
import { ForCreators } from './_components/ForCreators';
import { FourteenDayLine } from './_components/FourteenDayLine';
import { getHomeData } from './_components/homeData';
import { HomeHero } from './_components/HomeHero';
import { HowItWorks } from './_components/HowItWorks';

export const metadata: Metadata = {
  title: 'AIC Creator Platform: creator sales on Amazon, tracked to the payout',
  description:
    'AIC Creator Platform, from AI Creator Accelerator. A tracking link for every creator, campaign and placement, with Amazon sales synced through to each monthly statement.',
  robots: { index: true, follow: true },
  openGraph: {
    type: 'website',
    siteName: 'AIC Creator Platform',
    locale: 'en_US',
    title: 'AIC Creator Platform',
    description:
      'Creator sales on Amazon, tracked to the payout. A tracking link for every creator, campaign and placement.',
  },
  /* set here, not as a hand-written tag: Next derives a "summary" card from openGraph otherwise, and the page then
     carried two twitter:card tags (stage 12 run 2, head check) */
  twitter: {
    card: 'summary_large_image',
    title: 'AIC Creator Platform',
    description:
      'Creator sales on Amazon, tracked to the payout. A tracking link for every creator, campaign and placement.',
  },
};

export default async function Page() {
  /* the LCP image, preloaded as the static head did */
  preload('/images/creators/creator-gimbal-grey.jpg', {
    as: 'image',
    type: 'image/webp',
    imageSrcSet: srcSetFor('creators/creator-gimbal-grey.jpg'),
    imageSizes: '88px',
    fetchPriority: 'high',
  });
  const d = await getHomeData();
  return (
    <>
      {/* social card: written here, not in metadata, because SITE_URL is unknown and the metadata API would
          resolve a relative image against a made-up origin (README, before launch) */}
      <meta property="og:image" content="/images/og/og-home.jpg" />
      <meta property="og:image:alt" content="AIC Creator Platform" />
      <main id="main" tabIndex={-1}>
        <div className="t-home u-onNavy">
          <HomeHero d={d} />
          <HowItWorks d={d} />
          <ForBrands d={d} />
          <ForCreators d={d} />
          <FourteenDayLine
            product={d.show.sale.product + ', ' + d.show.sale.units + ' units'}
            amount={<Money v={d.show.sale.amount} />}
            commissionLabel={'Commission, ' + d.place}
            commissionNote={d.ofSale}
            commission={<Money v={d.saleCommission} />}
          />
          <AskBand />
        </div>
      </main>
    </>
  );
}
