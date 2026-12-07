import type { Metadata } from 'next';
import { QuietTable } from '@/components/table/QuietTable';
import { SyncAlerts } from './_components/SyncAlerts';
import { getSyncAlerts, listSyncStatus } from '@/lib/data';
import { requireArea } from '@/lib/server/viewer';

export const metadata: Metadata = {
  title: 'Sync monitoring: AIC Creator Platform',
  description: "Every brand's Amazon Ads sync, failures first.",
  robots: { index: false },
};

export default async function Page() {
  await requireArea('admin');
  const [syncStatus, alerts] = await Promise.all([listSyncStatus(), getSyncAlerts()]);
  return (
    <main className="o-appMain" id="main" tabIndex={-1}>
      <div className="t-app t-adminSync">
        <div className="o-appCol">
          <div className="o-pageHead">
            <h1 className="u-title">Sync monitoring</h1>
          </div>
          <p className="o-pageHead__intro">Every brand&apos;s Amazon Ads sync. Failures show first.</p>
          <div className="m-gapS" />
          <QuietTable
            data={syncStatus}
            label="Amazon Ads sync by brand"
            action="Retry now@Status=Failed"
            cols="Brand:lead|Last good sync:meta|Status:pill|Message:text"
          />
          <SyncAlerts enabled={alerts.enabled} recipients={alerts.recipients.join(', ')} />
        </div>
      </div>
    </main>
  );
}
