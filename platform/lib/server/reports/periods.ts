/* AIC Creator Platform: the calendar the brand reports run on. Days are ISO strings (YYYY-MM-DD), compared as text,
   so no clock sneaks into the maths; only the callers read the clock.

   Amazon credits a sale to a click for 14 days, so a day is final once its window has closed: day + 14 < today,
   which makes the last final day today - 15 (the same rule as the statements, lib/server/money/dates.ts).
   - The weekly report covers the latest full Monday-to-Sunday week whose days are all final.
   - The monthly report covers the last full calendar month; its late days may still be settling on the 3rd.
   - Weeks are ISO weeks ("2026-W47", the week's Thursday decides its year); months are "2026-11". */

export const ATTRIBUTION_DAYS = 14;
const DAY_MS = 86_400_000;
const ISO_DAY = /^(\d{4})-(\d{2})-(\d{2})$/;
const MONTHS = [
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

function toTime(day: string): number {
  const m = ISO_DAY.exec(day);
  if (!m) throw new RangeError('not a day: ' + day);
  return Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
}
const fromTime = (t: number) => new Date(t).toISOString().slice(0, 10);

/** true for a real calendar day between 2000 and 2100 ("2026-02-30" is not one) */
export function isRealDay(v: string): boolean {
  if (!ISO_DAY.test(v)) return false;
  const t = toTime(v);
  return fromTime(t) === v && v >= '2000-01-01' && v <= '2100-12-31';
}

export function addDays(day: string, n: number): string {
  return fromTime(toTime(day) + n * DAY_MS);
}

/** whole days from a to b (b - a) */
export function daysBetween(a: string, b: string): number {
  return Math.round((toTime(b) - toTime(a)) / DAY_MS);
}

/** 0 = Monday ... 6 = Sunday */
export function weekday(day: string): number {
  return (new Date(toTime(day)).getUTCDay() + 6) % 7;
}

/** the last day whose 14-day window had closed on `today` */
export const lastFinalDay = (today: string) => addDays(today, -(ATTRIBUTION_DAYS + 1));

/** "Nov 16" */
export function dayLabel(day: string): string {
  return MONTHS[Number(day.slice(5, 7)) - 1].slice(0, 3) + ' ' + Number(day.slice(8, 10));
}

/** "November" */
export const monthName = (key: string) => MONTHS[Number(key.slice(5, 7)) - 1];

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

export type ReportKind = 'Weekly' | 'Monthly';

/** One report period: its key ("2026-W47" or "2026-11"), its first and last day, and how it reads. */
export interface Period {
  key: string;
  kind: ReportKind;
  from: string;
  to: string;
  /** "Nov 16 to Nov 22, 2026" or "November 2026" */
  label: string;
}

/** the ISO week a day falls in: "2026-W47" */
export function isoWeekKey(day: string): string {
  const thursday = addDays(day, 3 - weekday(day));
  const year = Number(thursday.slice(0, 4));
  const jan4 = year + '-01-04';
  const week1Monday = addDays(jan4, -weekday(jan4));
  const week = Math.floor(daysBetween(week1Monday, thursday) / 7) + 1;
  return year + '-W' + String(week).padStart(2, '0');
}

export function weekPeriod(monday: string): Period {
  const sunday = addDays(monday, 6);
  return {
    key: isoWeekKey(monday),
    kind: 'Weekly',
    from: monday,
    to: sunday,
    label: dayLabel(monday) + ' to ' + dayLabel(sunday) + ', ' + sunday.slice(0, 4),
  };
}

export function monthPeriod(key: string): Period {
  const y = Number(key.slice(0, 4));
  const m = Number(key.slice(5, 7));
  const last = new Date(Date.UTC(y, m, 0)).getUTCDate();
  return {
    key,
    kind: 'Monthly',
    from: key + '-01',
    to: key + '-' + String(last).padStart(2, '0'),
    label: monthName(key) + ' ' + y,
  };
}

/** "2026-W47" or "2026-11" as a period, or null when it isn't one */
export function parsePeriod(raw: string): Period | null {
  const v = raw.trim();
  const w = /^(\d{4})-W(\d{1,2})$/.exec(v);
  if (w) {
    const year = Number(w[1]);
    const week = Number(w[2]);
    if (year < 2000 || year > 2100 || week < 1 || week > 53) return null;
    const jan4 = year + '-01-04';
    const monday = addDays(addDays(jan4, -weekday(jan4)), (week - 1) * 7);
    const p = weekPeriod(monday);
    // week 53 exists only in some years
    return p.key === year + '-W' + String(week).padStart(2, '0') ? p : null;
  }
  const m = /^(\d{4})-(\d{2})$/.exec(v);
  if (m) {
    const year = Number(m[1]);
    const month = Number(m[2]);
    if (year < 2000 || year > 2100 || month < 1 || month > 12) return null;
    return monthPeriod(v);
  }
  return null;
}

/** The weekly report's week on `today`: the latest Monday-to-Sunday week whose Sunday is final. */
export function weeklyPeriod(today: string): Period {
  const lastFinal = lastFinalDay(today);
  const sunday = addDays(lastFinal, -((weekday(lastFinal) + 1) % 7));
  return weekPeriod(addDays(sunday, -6));
}

/** The monthly report's month on `today`: the last full calendar month. */
export function monthlyPeriod(today: string): Period {
  const y = Number(today.slice(0, 4));
  const m = Number(today.slice(5, 7));
  const prev = new Date(Date.UTC(y, m - 2, 1)).toISOString().slice(0, 7);
  return monthPeriod(prev);
}

/** The periods a brand can download on `today`, newest first: the last `months` full months, then the last `weeks`
    full weeks (a recent one may still be settling; the report says so). */
export function recentPeriods(today: string, months = 4, weeks = 8): Period[] {
  const out: Period[] = [];
  let month = monthlyPeriod(today);
  for (let i = 0; i < months; i++) {
    out.push(month);
    month = monthlyPeriod(month.from);
  }
  // the latest Sunday before today ends the newest full week
  const sunday = addDays(today, -(weekday(today) + 1));
  for (let i = 0; i < weeks; i++) out.push(weekPeriod(addDays(sunday, -6 - 7 * i)));
  return out;
}

/** "Nov 17", "Nov 17 and Nov 18", "Nov 17 to Nov 21": a run of days as the emails say it */
export function daysPhrase(days: string[]): string {
  if (!days.length) return '';
  if (days.length === 1) return days[0];
  if (days.length === 2) return days[0] + ' and ' + days[1];
  return days[0] + ' to ' + days[days.length - 1];
}
