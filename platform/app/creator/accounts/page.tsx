import type { Metadata } from 'next';
import { AccountsActivity, AccountsScreen } from '@/components/partials/CreatorAccounts';
import { getCreatorAccounts } from '@/lib/data';
import { SyncNotice } from '@/components/media/SyncNotice';
import { metaFirstReads } from '@/lib/data/media';
import { requireArea } from '@/lib/server/viewer';

export const metadata: Metadata = {
  title: 'Accounts: AIC Creator Platform',
  description: 'Your Instagram and Facebook logins, the accounts AIC reads through them, and their activity.',
  robots: { index: false },
};

/* The signed-in creator's Instagram and Facebook logins and the accounts read through them (lib/data/journey.ts),
   with "reading your posts" while a new connection's first read is running. */
export default async function Page({ searchParams }: { searchParams: Promise<{ view?: string }> }) {
  const id = (await requireArea('creator')).creatorId ?? '';
  const [{ view }, data, reading] = await Promise.all([searchParams, getCreatorAccounts(id), metaFirstReads()]);
  return (
    <main className="o-appMain" id="main" tabIndex={-1}>
      <div className="t-app t-creator t-creatorAccounts">
        <div className="o-appCol">
          {reading && view !== 'activity' ? (
            <SyncNotice text="We’re reading your posts from Instagram and Facebook. They show here within a few minutes; this page updates by itself." />
          ) : null}
          {view === 'activity' ? <AccountsActivity events={data.activity} /> : <AccountsScreen data={data} />}
        </div>
      </div>
    </main>
  );
}
