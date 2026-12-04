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
  const [creators, rest, placements, links, statements, series] = await Promise.all([
    listBrandCreators(STANDIN.brandId),
    listBrandCreators(STANDIN.brandId, 2),
    listPlacementTotals(STANDIN.brandId),
    listBrandTrackingLinks(STANDIN.brandId),
    listStatements('2026-10'),
    getDailySeries(STANDIN.brandId),
  ]);
  return (
    <CsvExportCard
      series={series}
      tables={{
        /* R26: all 38 creators, one row each */
        'sales-by-creator': {
          ...creators,
          rows: creators.rows.concat(
            rest.rows.map((r, k) => {
              const at = (h: string) => r[rest.head.indexOf(h)] ?? '';
              return creators.head.map((h) =>
                h === '#' ? String(creators.rows.length + k + 1) : h === 'Campaigns' ? at('Campaign') : at(h),
              );
            }),
          ),
        },
        'sales-by-placement': placements,
        'tracking-links': links,
        ...(admin ? { statements } : {}),
      }}
    />
  );
}
