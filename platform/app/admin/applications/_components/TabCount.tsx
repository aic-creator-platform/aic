'use client';
/* AIC Creator Platform: an Applications tab's count, read from the rows as they show now (R06). A review decision
   changes a row's status in the table box, so the badge always equals the rows its tab shows. */
import { useTableBox } from '@/components/table/TableBox';

export function TabCount({ statuses, value, table }: { statuses: string[]; value: string; table: string }) {
  const box = useTableBox();
  const now = statuses.map((s, i) => box?.patches[table + ':' + i]?.Status ?? s);
  return <span className="a-chip__count">{value ? now.filter((s) => s === value).length : now.length}</span>;
}
