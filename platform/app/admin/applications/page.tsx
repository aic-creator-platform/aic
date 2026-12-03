import type { Metadata } from 'next';
import { QuietTable } from '@/components/table/QuietTable';
import { TableBox, TableChip } from '@/components/table/TableBox';
import { Icon } from '@/components/ui/Icon';
import { Review } from './_components/Review';
import { listApplications } from '@/lib/data';
import { column, countBy } from '@/lib/tables';

export const metadata: Metadata = {
  title: 'Applications: AIC Creator Platform',
  description: 'Creator applications waiting for review.',
  robots: { index: false },
};

const STATUSES = ['New', 'Under review', 'Approved', 'Declined'];

export default async function Page() {
  const applications = await listApplications();
  const counts = countBy(applications, 'Status');
  const first = column(applications, 'Creator')[0];
  return (
    <main className="o-appMain" id="main" tabIndex={-1}>
      <div className="t-app t-adminApplications">
        <TableBox chips={STATUSES}>
          <div className="o-appCol">
            <div className="o-pageHead">
              <h1 className="u-title">Applications</h1>
            </div>
            <div className="m-toolbar">
              <div className="m-chips" role="group" aria-label="Status">
                {STATUSES.map((st) => (
                  <TableChip key={st} value={st}>
                    {st}
                    <span className="a-chip__count">{counts[st] || 0}</span>
                  </TableChip>
                ))}
              </div>
            </div>
            <div className="o-queue">
              <QuietTable
                data={applications}
                label="Applications"
                sub="Handle"
                avatar="initials"
                filter="Status"
                rowdata="Anything else?"
                action="Review@Status=New,Under review"
                cols="Creator:person|Social accounts:text|Placements:places|Applied:meta|Status:pill|Waiting:wait"
              />
              {/* Pinned checklist card (Worth's inverse card) */}
              <aside className="m-checklist" aria-labelledby="after-title">
                <p className="m-checklist__title" id="after-title">
                  After you approve
                </p>
                <ul className="m-checklist__list">
                  <li className="m-checklist__item">
                    <span className="m-checklist__tile">
                      <Icon name="i-check" />
                    </span>
                    The creator can accept campaign invites
                  </li>
                  <li className="m-checklist__item">
                    <span className="m-checklist__tile">
                      <Icon name="i-link" />
                    </span>
                    They choose placements and get a link for each one
                  </li>
                  <li className="m-checklist__item">
                    <span className="m-checklist__tile">
                      <Icon name="i-discord" />
                    </span>
                    Discord gets a message as they finish each onboarding step
                  </li>
                </ul>
              </aside>
            </div>
          </div>
          <Review first={first} />
        </TableBox>
      </div>
    </main>
  );
}
