'use client';
/* AIC Creator Platform: analytics trends by week or by month; the toggle swaps the panels (Opta's sliding pill). */
import { useState, type ReactNode } from 'react';
import { Seg } from '@/components/ui/Seg';

type Period = 'weekly' | 'monthly';
const OPTIONS: { value: Period; label: string }[] = [
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
];

export function TrendPeriods({
  brandSelect,
  weekly,
  monthly,
}: {
  brandSelect: ReactNode;
  weekly: ReactNode;
  monthly: ReactNode;
}) {
  const [period, setPeriod] = useState<Period>('weekly');
  return (
    <>
      <div className="m-toolbar -flush">
        {brandSelect}
        <Seg options={OPTIONS} value={period} onChange={setPeriod} label="Trends by" className="-two" />
      </div>
      <div data-period-panel="weekly" hidden={period !== 'weekly'}>
        {weekly}
      </div>
      <div data-period-panel="monthly" hidden={period !== 'monthly'}>
        {monthly}
      </div>
    </>
  );
}
