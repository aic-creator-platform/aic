import type { Metadata } from 'next';
import { CsvExport } from '@/components/partials/CsvExport';
import { ReportHistory } from '@/components/partials/ReportHistory';
import { DialogEmailPreview } from '@/components/partials/DialogEmailPreview';
import { QuietTable } from '@/components/table/QuietTable';
import { DialogOpen, Dialogs } from '@/components/ui/Dialogs';
import { Icon } from '@/components/ui/Icon';
import { firstBrandRef, listReportSettings } from '@/lib/data';
import { ROUTES } from '@/lib/routes';
import { requireArea } from '@/lib/server/viewer';

export const metadata: Metadata = {
  title: 'Reports: AIC Creator Platform',
  description: 'Weekly and monthly email reports for every brand, and CSV exports.',
  robots: { index: false },
};

export default async function Page() {
  await requireArea('admin');
  const [reportSettings, brand] = await Promise.all([listReportSettings(), firstBrandRef()]);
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
                {brand ? (
                  <DialogOpen dialog="email-preview" className="a-button -secondary">
                    <Icon name="i-mail" />
                    Send a test
                  </DialogOpen>
                ) : null}
              </div>
              <p className="o-settings__body">Weekly and monthly reports go to each brand&apos;s team by email.</p>
              <QuietTable
                data={reportSettings}
                label="Email reports by brand"
                action="Edit>/view-brand?to=reports&brand={Slug}"
                cols="Brand:lead|Weekly:toggle|Monthly:toggle|Recipients:meta"
              />
            </section>
            <ReportHistory brandId={'all'} printHref={ROUTES.adminReports + '/print'} />
            {brand ? <CsvExport admin brandId={brand} /> : null}
          </div>
          {brand ? <DialogEmailPreview brandId={brand} /> : null}
        </div>
      </Dialogs>
    </main>
  );
}
