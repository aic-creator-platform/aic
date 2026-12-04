'use client';

/* R16: pick a week or month (and, for admin, a brand) and open its printable report in a new tab. */
import { useId, useState } from 'react';
import { Icon } from '@/components/ui/Icon';

export function ReportDownload({
  periods,
  brands,
  printHref,
}: {
  periods: { value: string; label: string; kind: string }[];
  brands?: { id: string; name: string }[];
  printHref: string;
}) {
  const uid = useId();
  const [period, setPeriod] = useState(periods[0]?.value ?? '2026-11');
  const [brand, setBrand] = useState(brands?.find((b) => b.id === 'haverly-skin')?.id ?? brands?.[0]?.id ?? '');
  const href = printHref + '?' + (brands ? 'brand=' + encodeURIComponent(brand) + '&' : '') + 'period=' + period;
  const months = periods.filter((p) => p.kind === 'Monthly');
  const weeks = periods.filter((p) => p.kind === 'Weekly');
  return (
    <div className="m-reportHist__pick">
      {brands && (
        <label className="m-reportHist__field" htmlFor={uid + 'b'}>
          <span className="a-field__label">Brand</span>
          <span className="a-select -field">
            <select id={uid + 'b'} value={brand} onChange={(e) => setBrand(e.target.value)}>
              {brands.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
            <Icon name="i-chev" />
          </span>
        </label>
      )}
      <label className="m-reportHist__field" htmlFor={uid + 'p'}>
        <span className="a-field__label">Period</span>
        <span className="a-select -field">
          <select id={uid + 'p'} value={period} onChange={(e) => setPeriod(e.target.value)}>
            <optgroup label="Months">
              {months.map((p) => (
                <option key={p.value} value={p.value}>
                  {p.label}
                </option>
              ))}
            </optgroup>
            <optgroup label="Weeks">
              {weeks.map((p) => (
                <option key={p.value} value={p.value}>
                  {p.label}
                </option>
              ))}
            </optgroup>
          </select>
          <Icon name="i-chev" />
        </span>
      </label>
      <a className="a-button -primary" href={href} target="_blank" rel="noopener">
        Download PDF
      </a>
    </div>
  );
}
