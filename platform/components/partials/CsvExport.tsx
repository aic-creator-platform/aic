/* AIC Creator Platform: the CSV export card (brand and admin reports): choose what to export and a date range. */
import {
  getDailySeries,
  listBrandCreators,
  listBrandTrackingLinks,
  listPlacementTotals,
  listStatements,
} from '@/lib/data';
import { STANDIN } from '@/lib/routes';
import { CsvExportCard } from './CsvExportCard';

export async function CsvExport({ admin = false }: { admin?: boolean }) {
  const [creators, placements, links, statements, series] = await Promise.all([
    listBrandCreators(STANDIN.brandId),
    listPlacementTotals(STANDIN.brandId),
    listBrandTrackingLinks(STANDIN.brandId),
    listStatements('2026-10'),
    getDailySeries(STANDIN.brandId),
  ]);
  return (
    <CsvExportCard
      series={series}
      tables={{
        'sales-by-creator': creators,
        'sales-by-placement': placements,
        'tracking-links': links,
        ...(admin ? { statements } : {}),
      }}
    />
  );
}
