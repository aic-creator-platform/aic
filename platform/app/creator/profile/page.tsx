import type { Metadata } from 'next';
import { PlaceTiles } from '@/components/partials/PlaceTiles';
import { getCreator, listCreatorConnections } from '@/lib/data';
import { ProfileForm } from './_components/ProfileForm';
import { requireArea } from '@/lib/server/viewer';

export async function generateMetadata(): Promise<Metadata> {
  const v = await requireArea('creator');
  const me = await getCreator(v.creatorId ?? '');
  return {
    title: 'Profile, ' + me.name + ': AIC Creator Platform',
    description: 'Your details, social accounts, placements and payout email.',
    robots: { index: false },
  };
}

export default async function Page() {
  const id = (await requireArea('creator')).creatorId ?? '';
  const [me, connections] = await Promise.all([getCreator(id), listCreatorConnections(id)]);
  return (
    <main className="o-appMain" id="main" tabIndex={-1}>
      <div className="t-app t-creator t-creatorProfile">
        <div className="o-appCol">
          <h1 className="u-title">Profile</h1>
          <ProfileForm me={me} placeTiles={<PlaceTiles />} connections={connections} />
        </div>
      </div>
    </main>
  );
}
