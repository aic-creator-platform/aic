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

/** `brandId`: the brand the brand screens show (the viewer's own); the admin card still reads the stand-in brand */
export async function CsvExport({ admin = false, brandId = STANDIN.brandId }: { admin?: boolean; brandId?: string }) {
  const [creators, rest, placements, links, statements, series] = await Promise.all([
    listBrandCreators(brandId),
    listBrandCreators(brandId, 2),
    listPlacementTotals(brandId),
    listBrandTrackingLinks(brandId),
    // statements are admin-only data: the brand card never reads them
    admin ? listStatements('2026-10') : Promise.resolve({ head: [], rows: [] }),
    getDailySeries(brandId),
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
