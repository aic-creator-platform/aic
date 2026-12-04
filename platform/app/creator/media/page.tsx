import type { Metadata } from 'next';
import { CreatorMediaScreen } from '@/components/media/MediaScreen';
import { getCreatorAccounts, getCreatorMediaData } from '@/lib/data';
import { STANDIN } from '@/lib/routes';

export const metadata: Metadata = {
  title: 'Media: AIC Creator Platform',
  description: 'Views, likes and comments on your Instagram and Facebook videos, and your accounts ranked.',
  robots: { index: false },
};

export default async function Page() {
  const [data, acc] = await Promise.all([
    getCreatorMediaData(STANDIN.creatorId),
    getCreatorAccounts(STANDIN.creatorId),
  ]);
  return (
    <main className="o-appMain" id="main" tabIndex={-1}>
      <div className="t-app t-media t-creatorMedia">
        <div className="o-appCol">
          <CreatorMediaScreen data={data} accounts={acc.accounts} />
        </div>
      </div>
    </main>
  );
}
