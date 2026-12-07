/* AIC Creator Platform: the calendar the money runs on. Days are ISO strings (YYYY-MM-DD) and months are YYYY-MM,
   compared as text, so no clock or timezone sneaks into the maths. Only todayIn() reads the clock.

   Amazon credits a sale to a click for 14 days, so a day is final once its window has closed: day + 14 < today.
   A month is final once its last day is. It may lock lockAfterDays later, so Amazon's 28-day restatement is in. */
import 'server-only';

/** Amazon Attribution's window: a click can still earn a sale for this many days */
export const ATTRIBUTION_DAYS = 14;

const ISO_DAY = /^(\d{4})-(\d{2})-(\d{2})$/;
const ISO_MONTH = /^(\d{4})-(\d{2})(?:-01)?$/;
const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

/** true for a real calendar day ("2026-02-30" is not one, though Date.parse accepts it) */
export function isRealDate(v: string): boolean {
  const m = ISO_DAY.exec(v);
  if (!m) return false;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  return y >= 2000 && y <= 2100 && mo >= 1 && mo <= 12 && d >= 1 && d <= daysInMonth(y, mo);
}

export function addDays(day: string, n: number): string {
  const m = ISO_DAY.exec(day);
  if (!m) throw new RangeError('not a day: ' + day);
  return new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]) + n)).toISOString().slice(0, 10);
}

export interface Month {
  /** "2026-11" */
  key: string;
  /** "2026-11-01", as the statements table stores it */
  first: string;
  /** "2026-11-30" */
  last: string;
}

/** "2026-11" (or "2026-11-01") as a month; anything else throws */
export function parseMonth(v: string): Month {
  const m = ISO_MONTH.exec(v.trim());
  const y = m ? Number(m[1]) : 0;
  const mo = m ? Number(m[2]) : 0;
  if (!m || y < 2000 || y > 2100 || mo < 1 || mo > 12) throw new RangeError('not a month: ' + v);
  const key = m[1] + '-' + m[2];
  return { key, first: key + '-01', last: key + '-' + String(daysInMonth(y, mo)).padStart(2, '0') };
}

export const isMonthKey = (v: string): boolean => /^\d{4}-\d{2}$/.test(v) && safe(() => parseMonth(v));

function safe(fn: () => unknown): boolean {
  try {
    fn();
    return true;
  } catch {
    return false;
  }
}

/** the month a day falls in: "2026-11-18" to "2026-11" */
export const monthOf = (day: string): string => day.slice(0, 7);

export function shiftMonth(key: string, n: number): string {
  const { first } = parseMonth(key);
  const d = new Date(Date.UTC(Number(first.slice(0, 4)), Number(first.slice(5, 7)) - 1 + n, 1));
  return d.toISOString().slice(0, 7);
}

/** today's date in a timezone (an IANA name such as UTC or America/Los_Angeles) */
export function todayIn(timeZone: string, now: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? '';
  return get('year') + '-' + get('month') + '-' + get('day');
}

/** "November 2026" */
export function monthLabel(key: string): string {
  const { first } = parseMonth(key);
  return MONTH_NAMES[Number(first.slice(5, 7)) - 1] + ' ' + first.slice(0, 4);
}

/** "Dec 28" */
export function dayLabel(day: string): string {
  return MONTH_NAMES[Number(day.slice(5, 7)) - 1].slice(0, 3) + ' ' + Number(day.slice(8, 10));
}

/** Where a month stands on a given day: which of its days are final, whether it is final, and when it may lock. */
export interface MonthWindow {
  month: Month;
  today: string;
  /** the month has begun (statements exist only for months that have) */
  started: boolean;
  /** the last day of the month whose window had closed, or null when none has */
  finalThrough: string | null;
  /** days from here on are still settling (the first day after finalThrough) */
  settlingFrom: string;
  /** the status the month's open and final statements take */
  status: 'open' | 'final';
  /** the month is final from the day after this one ("final after Dec 14") */
  finalAfter: string;
  /** the month may lock from the day after this one ("Ready to lock after Dec 28") */
  lockAfter: string;
  lockReady: boolean;
}

export function monthWindow(key: string, today: string, lockAfterDays: number): MonthWindow {
  const month = parseMonth(key);
  if (!ISO_DAY.test(today)) throw new RangeError('not a day: ' + today);
  // day + 14 < today, so the last final day is today - 15
  const lastFinal = addDays(today, -(ATTRIBUTION_DAYS + 1));
  const finalThrough = lastFinal < month.first ? null : lastFinal < month.last ? lastFinal : month.last;
  const finalAfter = addDays(month.last, ATTRIBUTION_DAYS);
  const lockAfter = addDays(finalAfter, lockAfterDays);
  return {
    month,
    today,
    started: month.first <= today,
    finalThrough,
    settlingFrom: finalThrough ? addDays(finalThrough, 1) : month.first,
    status: lastFinal >= month.last ? 'final' : 'open',
    finalAfter,
    lockAfter,
    lockReady: today > lockAfter,
  };
}
