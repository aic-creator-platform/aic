import type { Metadata } from 'next';
import { AdminMediaScreen } from '@/components/media/MediaScreen';
import { getAdminMediaData } from '@/lib/data';
import { SyncNotice } from '@/components/media/SyncNotice';
import { metaFirstReads } from '@/lib/data/media';
import { packMedia } from '@/lib/media';
import { requireArea } from '@/lib/server/viewer';

export const metadata: Metadata = {
  title: 'Media: AIC Creator Platform',
  description: 'Views, likes, comments and posting across every brand’s creators, tied to their link sales.',
  robots: { index: false },
};

/* every brand at once while that's small enough to send; at 2,000 creators one brand at a time (?brand=<slug>) */
export default async function Page({ searchParams }: { searchParams: Promise<{ brand?: string }> }) {
  await requireArea('admin');
  const [{ data, pick }, reading] = await Promise.all([
    getAdminMediaData((await searchParams).brand),
    metaFirstReads(),
  ]);
  return (
    <main className="o-appMain" id="main" tabIndex={-1}>
      <div className="t-app t-media">
        <div className="o-appCol">
          {reading ? (
            <SyncNotice
              text={
                (reading === 1
                  ? '1 creator just connected Instagram or Facebook'
                  : reading + ' creators just connected Instagram or Facebook') +
                '. Their posts show here within a few minutes; this page updates by itself.'
              }
            />
          ) : null}
          <AdminMediaScreen data={packMedia(data)} pick={pick} />
        </div>
      </div>
    </main>
  );
}
