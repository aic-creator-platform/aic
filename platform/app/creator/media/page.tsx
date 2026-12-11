import type { Metadata } from 'next';
import { CreatorMediaScreen } from '@/components/media/MediaScreen';
import { getCreator, getCreatorAccounts, getCreatorMediaData } from '@/lib/data';
import { SyncNotice } from '@/components/media/SyncNotice';
import { metaFirstReads } from '@/lib/data/media';
import { packMedia } from '@/lib/media';
import { requireArea } from '@/lib/server/viewer';

export const metadata: Metadata = {
  title: 'Media: AIC Creator Platform',
  description: 'Views, likes and comments on your Instagram and Facebook videos, and your accounts ranked.',
  robots: { index: false },
};

/* The signed-in creator's own posts, read through the Instagram and Facebook accounts they connected; with none
   connected there's nothing to show. */
export default async function Page() {
  const id = (await requireArea('creator')).creatorId ?? '';
  const [me, acc, reading] = await Promise.all([getCreator(id), getCreatorAccounts(id), metaFirstReads()]);
  const data = await getCreatorMediaData(acc.accounts.length ? me.id : '');
  return (
    <main className="o-appMain" id="main" tabIndex={-1}>
      <div className="t-app t-media t-creatorMedia">
        <div className="o-appCol">
          {reading ? (
            <SyncNotice text="We’re reading your posts from Instagram and Facebook. They show here within a few minutes; this page updates by itself." />
          ) : null}
          <CreatorMediaScreen data={packMedia(data)} accounts={acc.accounts} />
        </div>
      </div>
    </main>
  );
}
