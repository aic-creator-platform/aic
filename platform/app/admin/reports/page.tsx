import type { Metadata } from 'next';
import { CsvExport } from '@/components/partials/CsvExport';
import { ReportHistory } from '@/components/partials/ReportHistory';
import { DialogEmailPreview } from '@/components/partials/DialogEmailPreview';
import { QuietTable } from '@/components/table/QuietTable';
import { DialogOpen, Dialogs } from '@/components/ui/Dialogs';
import { Icon } from '@/components/ui/Icon';
import { listReportSettings } from '@/lib/data';
import { ROUTES, STANDIN } from '@/lib/routes';
import { requireArea } from '@/lib/server/viewer';

export const metadata: Metadata = {
  title: 'Reports: AIC Creator Platform',
  description: 'Weekly and monthly email reports for every brand, and CSV exports.',
  robots: { index: false },
};

export default async function Page() {
  await requireArea('admin');
  const reportSettings = await listReportSettings();
  return (
    <main className="o-appMain" id="main" tabIndex={-1}>
      <Dialogs ids={['email-preview']}>
        <div className="t-app t-adminReports">
          <div className="o-appCol">
            <div className="o-pageHead">
              <h1 className="u-title">Reports</h1>
            </div>
            <section className="m-card m-reportCard" aria-labelledby="er-title">
              <div className="m-card__title -row">
                <h2 className="o-settings__title" id="er-title">
                  Email reports
                </h2>
                <DialogOpen dialog="email-preview" className="a-button -secondary">
                  <Icon name="i-mail" />
                  Send a test
                </DialogOpen>
              </div>
              <p className="o-settings__body">Weekly and monthly reports go to each brand&apos;s team by email.</p>
              <QuietTable
                data={reportSettings}
                label="Email reports by brand"
                action="Edit>/admin/users"
                cols="Brand:lead|Weekly:toggle|Monthly:toggle|Recipients:meta"
              />
            </section>
            <ReportHistory brandId={'all'} printHref={ROUTES.adminReports + '/print'} />
            <CsvExport admin />
          </div>
          <DialogEmailPreview brandId={STANDIN.brandId} />
        </div>
      </Dialogs>
    </main>
  );
}
