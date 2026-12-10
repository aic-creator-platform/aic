import type { Metadata } from 'next';
import { ReportDoc } from '@/components/partials/ReportDoc';
import { redirect } from 'next/navigation';
import { firstBrandRef, getBrandReport, getPlatformSettings } from '@/lib/data';
import { ROUTES } from '@/lib/routes';
import { requireArea } from '@/lib/server/viewer';

export const metadata: Metadata = {
  title: 'Report: AIC Creator Platform',
  description: 'A printable brand report.',
  robots: { index: false },
};

export default async function Page({ searchParams }: { searchParams: Promise<{ period?: string; brand?: string }> }) {
  await requireArea('admin');
  const { period, brand } = await searchParams;
  const ref = brand ?? (await firstBrandRef());
  if (!ref) redirect(ROUTES.adminReports);
  const [report, settings] = await Promise.all([getBrandReport(ref, period ?? ''), getPlatformSettings()]);
  return (
    <main className="o-appMain" id="main" tabIndex={-1}>
      <div className="t-app t-reportPrint">
        <div className="o-appCol">
          <ReportDoc report={report} whiteLabel={settings.whiteLabel} backHref={ROUTES.adminReports} />
        </div>
      </div>
    </main>
  );
}
