'use client';
/* AIC Creator Platform: the CSV export card. Sales by day follows the date range (the shared picker: presets, a
   custom range); the other choices export their table as it stands. R26: raw numbers, ISO dates, Form as words,
   every row. A real download, then the shared toast. */
import { useState } from 'react';
import { DateRangeProvider, useDateRange } from '@/components/providers/DateRangeProvider';
import { useToast } from '@/components/providers/ToastProvider';
import { DateRangeButton } from '@/components/ui/DateRange';
import { Icon } from '@/components/ui/Icon';
import { downloadText, toCsv } from '@/lib/client/files';
import { addDays, daysBetween, dayValue, rangeToday, windowStart } from '@/lib/range';
import type { DailySeries, TableData } from '@/lib/types';

const CHOICES: [string, string][] = [
  ['sales-by-day', 'Sales by day'],
  ['sales-by-creator', 'Sales by creator'],
  ['sales-by-placement', 'Sales by placement'],
  ['tracking-links', 'Tracking links'],
  ['statements', 'Statements'],
];

const FORM: Record<string, string> = { '1': 'up', '0': 'flat', '-1': 'down' };

/** a table as rows to export: the # column dropped, Form as "up,flat,down" */
function tableRows(t: TableData): (string | number)[][] {
  const keep = t.head.map((h, i) => (h === '#' ? -1 : i)).filter((i) => i > -1);
  const form = t.head.indexOf('Form');
  return [
    keep.map((i) => t.head[i]),
    ...t.rows.map((r) =>
      keep.map((i) =>
        i === form && (r[i] ?? '').trim().startsWith('[')
          ? ((r[i] ?? '').match(/-?\d/g) || []).map((x) => FORM[x] ?? x).join(',')
          : (r[i] ?? ''),
      ),
    ),
  ];
}

function Card({ series, tables }: { series: DailySeries; tables: Record<string, TableData> }) {
  const toast = useToast();
  const { range } = useDateRange();
  const [what, setWhat] = useState('sales-by-day');

  function exportCsv() {
    let rows: (string | number)[][];
    let name = 'aic-' + what;
    if (what === 'sales-by-day') {
      rows = [['Date', 'Clicks', 'Sales', 'Status']];
      for (let k = 0; k < range.days; k++) {
        const iso = addDays(range.start, k);
        if (iso > rangeToday()) break;
        const i = daysBetween(windowStart(), iso);
        const settling = i >= series.finalDays;
        rows.push([
          iso,
          Math.round(dayValue(series.clicks, iso, series.finalDays)),
          Math.round(dayValue(series.sales, iso, series.finalDays) * 100) / 100,
          settling ? 'Settling, day ' + (30 - i) + ' of 14' : 'Final',
        ]);
      }
      name += '-' + range.start + '-to-' + range.end;
    } else {
      rows = tableRows(tables[what]);
    }
    downloadText(toCsv(rows, +rangeToday().slice(0, 4)), name + '.csv');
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
        <DateRangeButton align="start" />
        <button className="a-button -primary" type="button" onClick={exportCsv}>
          <Icon name="i-download" />
          Export CSV
        </button>
      </div>
    </section>
  );
}

export function CsvExportCard(props: { series: DailySeries; tables: Record<string, TableData> }) {
  return (
    <DateRangeProvider>
      <Card {...props} />
    </DateRangeProvider>
  );
}
