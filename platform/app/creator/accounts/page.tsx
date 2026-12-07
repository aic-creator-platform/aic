import type { Metadata } from 'next';
import { AccountsActivity, AccountsScreen } from '@/components/partials/CreatorAccounts';
import { getCreatorAccounts } from '@/lib/data';
import { requireArea } from '@/lib/server/viewer';

export const metadata: Metadata = {
  title: 'Accounts: AIC Creator Platform',
  description: 'Your Instagram and Facebook logins, the accounts AIC reads through them, and their activity.',
  robots: { index: false },
};

/* Instagram and Facebook logins wait for the Meta connection: getCreatorAccounts answers for the signed-in creator
   only, with no accounts until it is built (lib/data/journey.ts). */
export default async function Page({ searchParams }: { searchParams: Promise<{ view?: string }> }) {
  const id = (await requireArea('creator')).creatorId ?? '';
  const [{ view }, data] = await Promise.all([searchParams, getCreatorAccounts(id)]);
  return (
    <main className="o-appMain" id="main" tabIndex={-1}>
      <div className="t-app t-creator t-creatorAccounts">
        <div className="o-appCol">
          {view === 'activity' ? <AccountsActivity events={data.activity} /> : <AccountsScreen data={data} />}
        </div>
      </div>
    </main>
  );
}
