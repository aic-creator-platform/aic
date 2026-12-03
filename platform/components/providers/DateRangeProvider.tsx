'use client';
/* AIC Creator Platform: the brand's date range (Last 7, 14 or 30 days).

   The top bar's range panel sets it; the brand overview redraws for it and its page head follows it. The range is
   offered only where a screen can redraw for it (copy.md: leave it out otherwise), so the top bar's range button
   shows only while such a screen is mounted (useOfferDateRange). */
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

export type DateRange = { days: number; label: string; dates: string };

type Ctx = {
  ranges: DateRange[];
  range: DateRange;
  setDays: (days: number) => void;
  offered: boolean;
  offer: () => () => void;
};

const DateRangeContext = createContext<Ctx | null>(null);

export function DateRangeProvider({
  ranges,
  initial = 30,
  children,
}: {
  ranges: DateRange[];
  initial?: number;
  children: ReactNode;
}) {
  const [days, setDays] = useState(initial);
  const [offers, setOffers] = useState(0);
  const offer = useCallback(() => {
    setOffers((n) => n + 1);
    return () => setOffers((n) => n - 1);
  }, []);
  const value = useMemo<Ctx>(
    () => ({
      ranges,
      range: ranges.find((r) => r.days === days) ?? ranges[ranges.length - 1],
      setDays,
      offered: offers > 0,
      offer,
    }),
    [ranges, days, offers, offer],
  );
  return <DateRangeContext.Provider value={value}>{children}</DateRangeContext.Provider>;
}

export function useDateRange(): Ctx {
  const c = useContext(DateRangeContext);
  if (!c) throw new Error('DateRangeProvider is missing (the brand layout provides it)');
  return c;
}

/** a screen that redraws for the range calls this, so the top bar offers the range while it is on screen */
export function useOfferDateRange(): DateRange {
  const { offer, range } = useDateRange();
  useEffect(() => offer(), [offer]);
  return range;
}
