import type { Metadata } from 'next';
import { AuditLog } from './_components/AuditLog';
import { listAuditEvents } from '@/lib/data';
import { requireArea } from '@/lib/server/viewer';

export const metadata: Metadata = {
  title: 'Audit log: AIC Creator Platform',
  description: 'Every change across AIC: who made it, when, and the value before and after.',
  robots: { index: false },
};

export default async function Page() {
  await requireArea('admin');
  const events = await listAuditEvents();
  return (
    <main className="o-appMain" id="main" tabIndex={-1}>
      <div className="t-app t-adminAudit">
        <div className="o-appCol">
          <div className="o-pageHead">
            <h1 className="u-title">Audit log</h1>
          </div>
          <p className="o-pageHead__intro">
            Every change to commission rules, statements, payouts, invites, links and connections: who made it, when,
            and the value before and after.
          </p>
          <AuditLog events={events} />
        </div>
      </div>
    </main>
  );
}
