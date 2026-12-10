import type { Metadata } from 'next';
import { BrandMediaScreen } from '@/components/media/MediaScreen';
import { getBrand, getMediaData } from '@/lib/data';
import { packMedia } from '@/lib/media';
import { pageBrand } from '../_components/pageBrand';

export async function generateMetadata(): Promise<Metadata> {
  const brand = await getBrand(await pageBrand());
  return {
    title: 'Media, ' + brand.name + ': AIC Creator Platform',
    description: 'Views, likes, comments and posting for ' + brand.name + '’s creators, tied to their link sales.',
    robots: { index: false },
  };
}

export default async function Page() {
  const brandId = await pageBrand('/brand/media');
  const data = await getMediaData(brandId);
  return (
    <main className="o-appMain" id="main" tabIndex={-1}>
      <div className="t-app t-media">
        <div className="o-appCol">
          <BrandMediaScreen data={packMedia(data)} />
        </div>
      </div>
    </main>
  );
}
