import type { Metadata } from 'next';
import { BrandMediaScreen } from '@/components/media/MediaScreen';
import { getBrand, getMediaData } from '@/lib/data';
import { STANDIN } from '@/lib/routes';

export async function generateMetadata(): Promise<Metadata> {
  const brand = await getBrand(STANDIN.brandId);
  return {
    title: 'Media, ' + brand.name + ': AIC Creator Platform',
    description: 'Views, likes, comments and posting for ' + brand.name + '’s creators, tied to their link sales.',
    robots: { index: false },
  };
}

export default async function Page() {
  const data = await getMediaData(STANDIN.brandId);
  return (
    <main className="o-appMain" id="main" tabIndex={-1}>
      <div className="t-app t-media">
        <div className="o-appCol">
          <BrandMediaScreen data={data} />
        </div>
      </div>
    </main>
  );
}
