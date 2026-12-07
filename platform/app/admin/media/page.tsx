import type { Metadata } from 'next';
import { AdminMediaScreen } from '@/components/media/MediaScreen';
import { getMediaData } from '@/lib/data';
import { requireArea } from '@/lib/server/viewer';

export const metadata: Metadata = {
  title: 'Media: AIC Creator Platform',
  description: 'Views, likes, comments and posting across every brand’s creators, tied to their link sales.',
  robots: { index: false },
};

export default async function Page() {
  await requireArea('admin');
  const data = await getMediaData();
  return (
    <main className="o-appMain" id="main" tabIndex={-1}>
      <div className="t-app t-media">
        <div className="o-appCol">
          <AdminMediaScreen data={data} />
        </div>
      </div>
    </main>
  );
}
