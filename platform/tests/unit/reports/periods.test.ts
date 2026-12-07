/* The report calendar (lib/server/reports/periods.ts): which week and month each report covers, ISO weeks at year
   ends, and the periods a brand can download. No database. */
import { describe, expect, it } from 'vitest';
import {
  daysPhrase,
  isoWeekKey,
  lastFinalDay,
  monthlyPeriod,
  parsePeriod,
  recentPeriods,
  weeklyPeriod,
} from '@/lib/server/reports/periods';

describe('report periods', () => {
  it('a day is final once its 14-day window has closed', () => {
    expect(lastFinalDay('2026-12-07')).toBe('2026-11-22');
    expect(lastFinalDay('2026-03-01')).toBe('2026-02-14');
  });

  it('the weekly report covers the latest Monday-to-Sunday week that is all final', () => {
    // sent Monday Dec 7: the last final day is Sunday Nov 22, so that week is complete
    expect(weeklyPeriod('2026-12-07')).toMatchObject({ key: '2026-W47', from: '2026-11-16', to: '2026-11-22' });
    expect(weeklyPeriod('2026-12-07').label).toBe('Nov 16 to Nov 22, 2026');
    // a day earlier, Nov 22 isn't final yet: the week before
    expect(weeklyPeriod('2026-12-06')).toMatchObject({ key: '2026-W46', from: '2026-11-09', to: '2026-11-15' });
    // a Tuesday catch-up gives the same week as its Monday
    expect(weeklyPeriod('2026-12-08').key).toBe('2026-W47');
    // across a year end
    expect(weeklyPeriod('2026-01-12')).toMatchObject({ from: '2025-12-22', to: '2025-12-28', key: '2025-W52' });
  });

  it('the monthly report covers the last full calendar month', () => {
    expect(monthlyPeriod('2026-12-03')).toMatchObject({ key: '2026-11', from: '2026-11-01', to: '2026-11-30' });
    expect(monthlyPeriod('2026-01-03')).toMatchObject({ key: '2025-12', from: '2025-12-01', to: '2025-12-31' });
    expect(monthlyPeriod('2028-03-03').to).toBe('2028-02-29');
    expect(monthlyPeriod('2026-03-03').to).toBe('2026-02-28');
  });

  it('reads ISO weeks the way the calendar does', () => {
    expect(isoWeekKey('2026-01-01')).toBe('2026-W01'); // a Thursday
    expect(isoWeekKey('2025-12-29')).toBe('2026-W01'); // its Monday
    expect(isoWeekKey('2027-01-01')).toBe('2026-W53'); // 2026 has 53 weeks
    expect(isoWeekKey('2021-01-03')).toBe('2020-W53');
    expect(parsePeriod('2026-W53')).toMatchObject({ from: '2026-12-28', to: '2027-01-03' });
    expect(parsePeriod('2025-W53')).toBeNull();
    expect(parsePeriod('2026-W1')).toMatchObject({ key: '2026-W01', from: '2025-12-29' });
  });

  it('parses months and refuses anything else', () => {
    expect(parsePeriod('2026-11')).toMatchObject({ kind: 'Monthly', label: 'November 2026', to: '2026-11-30' });
    for (const bad of ['2026-13', '2026-00', '1999-12', '2026-W54', '2026-W00', 'nope', '2026-11-01', ''])
      expect(parsePeriod(bad)).toBeNull();
  });

  it('lists the last four full months and the last eight full weeks, newest first', () => {
    const ps = recentPeriods('2026-12-07');
    expect(ps.slice(0, 4).map((p) => p.key)).toEqual(['2026-11', '2026-10', '2026-09', '2026-08']);
    expect(ps.slice(4).map((p) => p.key)).toEqual([
      '2026-W49',
      '2026-W48',
      '2026-W47',
      '2026-W46',
      '2026-W45',
      '2026-W44',
      '2026-W43',
      '2026-W42',
    ]);
    // on a Sunday that week isn't over yet
    expect(recentPeriods('2026-12-06')[4].key).toBe('2026-W48');
  });

  it('says a run of days the way the emails do', () => {
    expect(daysPhrase([])).toBe('');
    expect(daysPhrase(['Nov 17'])).toBe('Nov 17');
    expect(daysPhrase(['Nov 17', 'Nov 18'])).toBe('Nov 17 and Nov 18');
    expect(daysPhrase(['Nov 17', 'Nov 18', 'Nov 19'])).toBe('Nov 17 to Nov 19');
  });
});
