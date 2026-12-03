'use client';
/* AIC Creator Platform: the CSV export card. Sales by day follows the date range; the other choices export their
   table as it stands. A real download, then the shared toast. */
import { useState } from 'react';
import { useToast } from '@/components/providers/ToastProvider';
import { Icon } from '@/components/ui/Icon';
import { downloadText, toCsv } from '@/lib/client/files';
import { dayNames } from '@/lib/format';
import type { DailySeries, TableData } from '@/lib/types';

const CHOICES: [string, string][] = [
  ['sales-by-day', 'Sales by day'],
  ['sales-by-creator', 'Sales by creator'],
  ['sales-by-placement', 'Sales by placement'],
  ['tracking-links', 'Tracking links'],
  ['statements', 'Statements'],
];

export function CsvExportCard({ series, tables }: { series: DailySeries; tables: Record<string, TableData> }) {
  const toast = useToast();
  const [what, setWhat] = useState('sales-by-day');
  const [range, setRange] = useState('Last 30 days');

  function exportCsv() {
    let rows: (string | number)[][];
    if (what === 'sales-by-day') {
      const names = dayNames(30);
      const days = parseInt((range.match(/\d+/) || ['30'])[0], 10);
      rows = [['Date', 'Clicks', 'Sales', 'Status']];
      for (let i = 30 - days; i < 30; i++)
        rows.push([
          names[i] + ' 2026',
          series.clicks[i],
          series.sales[i].toFixed(2),
          i < series.finalDays ? 'Final' : 'Settling, day ' + (30 - i) + ' of 14',
        ]);
    } else {
      const t = tables[what];
      rows = [t.head, ...t.rows];
    }
    downloadText(toCsv(rows), 'aic-' + what + '.csv');
    toast('Your CSV is downloading.');
  }

  return (
    <section className="m-card m-csv" aria-labelledby="csv-title">
      <h2 className="o-settings__title" id="csv-title">
        CSV export
      </h2>
      <p className="o-settings__body">Choose what to export and a date range.</p>
      <fieldset className="a-field m-csv__what">
        <legend className="sr-only">CSV export</legend>
        <div className="m-choices -row">
          {CHOICES.filter(([v]) => v === 'sales-by-day' || v in tables).map(([v, label]) => (
            <label key={v} className="m-choice">
              <input type="radio" name="csv_what" value={v} checked={what === v} onChange={() => setWhat(v)} />
              {label}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="m-csv__foot">
        <label className="a-select">
          <span className="sr-only">Date range</span>
          <select value={range} onChange={(e) => setRange(e.target.value)}>
            <option>Last 7 days</option>
            <option>Last 14 days</option>
            <option>Last 30 days</option>
          </select>
          <Icon name="i-chev" />
        </label>
        <button className="a-button -primary" type="button" onClick={exportCsv}>
          <Icon name="i-download" />
          Export CSV
        </button>
      </div>
    </section>
  );
}
