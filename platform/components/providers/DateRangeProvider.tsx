'use client';
/* AIC Creator Platform: the shared date range (R15). Presets (Last 7, 14 and 30 days, This month, Last month,
   Last quarter), a custom range, and "Compare to" (the previous period, the same period last month, or none).

   One provider per region that redraws for the range: the brand layout holds one for the brand screens, and a
   screen can hold its own (admin analytics). <DateRangeButton> (components/ui/DateRange.tsx) sets it; outside any
   provider the button keeps a range of its own. The top bar's range button shows only while a screen that redraws
   for the range is mounted (useOfferDateRange). */
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  COMPARE_LABEL,
  rangePresets,
  compareSpan,
  compareText,
  presetRange,
  spanText,
  type CompareMode,
  type DateRange,
  type PresetKey,
  type Span,
} from '@/lib/range';

export type { CompareMode, DateRange } from '@/lib/range';

type Ctx = {
  /** the presets, in the order the picker lists them */
  ranges: DateRange[];
  range: DateRange;
  compare: CompareMode;
  /** the comparison span, or null for "No comparison" */
  comparison: (Span & { dates: string }) | null;
  /** "vs Oct 4 to Nov 2", or '' with no comparison: KPI deltas name their comparison with it */
  vs: string;
  /** "Previous period" */
  compareLabel: string;
  setRange: (r: DateRange) => void;
  setCompare: (m: CompareMode) => void;
  /** the earlier API: 7, 14 or 30 picks Last N days */
  setDays: (days: number) => void;
  offered: boolean;
  offer: () => () => void;
};

const DateRangeContext = createContext<Ctx | null>(null);

const BY_DAYS: Record<number, Exclude<PresetKey, 'custom'>> = { 7: 'last7', 14: 'last14', 30: 'last30' };

export function DateRangeProvider({
  initial = 'last30',
  compare: initialCompare = 'previous',
  children,
}: {
  /** accepted for the earlier API (the brand layout passes its three ranges); the presets are shared now */
  ranges?: { days: number; label: string; dates: string }[];
  /** a preset, or 7, 14 or 30 */
  initial?: Exclude<PresetKey, 'custom'> | number;
  compare?: CompareMode;
  children: ReactNode;
}) {
  const start = typeof initial === 'number' ? (BY_DAYS[initial] ?? 'last30') : initial;
  const [range, setRange] = useState<DateRange>(() => presetRange(start));
  const [compare, setCompare] = useState<CompareMode>(initialCompare);
  const [offers, setOffers] = useState(0);
  const offer = useCallback(() => {
    setOffers((n) => n + 1);
    return () => setOffers((n) => n - 1);
  }, []);
  const setDays = useCallback((days: number) => setRange(presetRange(BY_DAYS[days] ?? 'last30')), []);
  const value = useMemo<Ctx>(() => {
    const c = compareSpan(range, compare);
    return {
      ranges: rangePresets(),
      range,
      compare,
      comparison: c ? { ...c, dates: spanText(c) } : null,
      vs: compareText(range, compare),
      compareLabel: COMPARE_LABEL[compare],
      setRange,
      setCompare,
      setDays,
      offered: offers > 0,
      offer,
    };
  }, [range, compare, offers, offer, setDays]);
  return <DateRangeContext.Provider value={value}>{children}</DateRangeContext.Provider>;
}

export function useDateRange(): Ctx {
  const c = useContext(DateRangeContext);
  if (!c) throw new Error('DateRangeProvider is missing (the brand layout provides it)');
  return c;
}

/** the range of the nearest provider, or null outside one */
export function useDateRangeMaybe(): Ctx | null {
  return useContext(DateRangeContext);
}

/** a screen that redraws for the range calls this, so the top bar offers the range while it is on screen */
export function useOfferDateRange(): DateRange {
  const { offer, range } = useDateRange();
  useEffect(() => offer(), [offer]);
  return range;
}
