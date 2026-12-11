import type { Metadata } from 'next';
import { RequestsTable } from './_components/RequestsTable';
import { listAccessRequests } from '@/lib/data';
import { requireArea } from '@/lib/server/viewer';

export const metadata: Metadata = {
  title: 'Access requests: AIC Creator Platform',
  description: 'Brands and agencies asking for access to AIC.',
  robots: { index: false },
};

/* Brands and agencies that filled in Request access. Add brand opens Add a brand filled in from the request (and
   marks it done once the brand is created); Contacted and Decline record what happened without adding one. */
export default async function Page() {
  await requireArea('admin');
  const requests = await listAccessRequests();
  return (
    <main className="o-appMain" id="main" tabIndex={-1}>
      <div className="t-app t-adminRequests">
        <div className="o-appCol">
          <div className="o-pageHead">
            <h1 className="u-title">Access requests</h1>
          </div>
          <p className="o-pageHead__intro">
            Brands and agencies that asked for access. Reply to them by email, then add the brand: its contact gets an
            invite to set up their account.
          </p>
          <RequestsTable rows={requests} />
        </div>
      </div>
    </main>
  );
}
