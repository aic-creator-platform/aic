import type { Metadata } from 'next';
import { ReportDoc } from '@/components/partials/ReportDoc';
import { getBrandReport } from '@/lib/data';
import { getSetting } from '@/lib/server/settings';
import { ROUTES } from '@/lib/routes';
import { pageBrand } from '../../_components/pageBrand';

export const metadata: Metadata = {
  title: 'Report: AIC Creator Platform',
  description: 'A printable brand report.',
  robots: { index: false },
};

export default async function Page({ searchParams }: { searchParams: Promise<{ period?: string }> }) {
  const brandId = await pageBrand('/brand/reports/print');
  const { period } = await searchParams;
  // the report's white-label name and colours (platform settings as a whole are admin-only)
  const [report, whiteLabel] = await Promise.all([getBrandReport(brandId, period ?? ''), getSetting('white-label')]);
  return (
    <main className="o-appMain" id="main" tabIndex={-1}>
      <div className="t-app t-reportPrint">
        <div className="o-appCol">
          <ReportDoc report={report} whiteLabel={whiteLabel} backHref={ROUTES.brandReports} />
        </div>
      </div>
    </main>
  );
}
