/* The money calendar: which days are final (day + 14 < today), when a month is final, and when it may lock. */
import { describe, expect, it } from 'vitest';
import {
  addDays,
  dayLabel,
  isMonthKey,
  isRealDate,
  monthLabel,
  monthWindow,
  parseMonth,
  shiftMonth,
  todayIn,
} from '@/lib/server/money/dates';

describe('days and months', () => {
  it('knows real days from impossible ones', () => {
    expect(isRealDate('2026-02-28')).toBe(true);
    expect(isRealDate('2028-02-29')).toBe(true);
    expect(isRealDate('2026-02-29')).toBe(false);
    expect(isRealDate('2026-02-30')).toBe(false);
    expect(isRealDate('2026-13-01')).toBe(false);
    expect(isRealDate('2026-1-01')).toBe(false);
    expect(isRealDate('26-01-01')).toBe(false);
  });

  it('parses months and their last day', () => {
    expect(parseMonth('2026-11')).toEqual({ key: '2026-11', first: '2026-11-01', last: '2026-11-30' });
    expect(parseMonth('2028-02-01').last).toBe('2028-02-29');
    expect(() => parseMonth('2026-13')).toThrow();
    expect(() => parseMonth('2026-11-15')).toThrow();
    expect(() => parseMonth('nov')).toThrow();
    expect(isMonthKey('2026-11')).toBe(true);
    expect(isMonthKey('2026-11-01')).toBe(false);
    expect(isMonthKey('2026-00')).toBe(false);
  });

  it('moves across month and year ends', () => {
    expect(addDays('2026-11-30', 14)).toBe('2026-12-14');
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
    expect(shiftMonth('2026-12', 1)).toBe('2027-01');
    expect(shiftMonth('2026-01', -1)).toBe('2025-12');
  });

  it('labels months and days as the screens do', () => {
    expect(monthLabel('2026-11')).toBe('November 2026');
    expect(dayLabel('2026-12-28')).toBe('Dec 28');
    expect(dayLabel('2026-12-05')).toBe('Dec 5');
  });

  it('reads today in the money timezone', () => {
    const now = new Date('2026-12-07T03:00:00Z');
    expect(todayIn('UTC', now)).toBe('2026-12-07');
    expect(todayIn('America/Los_Angeles', now)).toBe('2026-12-06');
    expect(todayIn('Asia/Tokyo', new Date('2026-12-31T16:00:00Z'))).toBe('2027-01-01');
  });
});

describe('monthWindow: settling, final and lock dates', () => {
  it('a day is final once day + 14 < today', () => {
    // Dec 2: Nov 17 + 14 = Dec 1 < Dec 2 (final), Nov 18 + 14 = Dec 2 (not yet)
    const w = monthWindow('2026-11', '2026-12-02', 14);
    expect(w.finalThrough).toBe('2026-11-17');
    expect(w.settlingFrom).toBe('2026-11-18');
    expect(w.status).toBe('open');
  });

  it('November turns final on Dec 15 ("final after Dec 14") and may lock after Dec 28 by default', () => {
    const before = monthWindow('2026-11', '2026-12-14', 14);
    expect(before.status).toBe('open');
    expect(before.finalThrough).toBe('2026-11-29');
    expect(before.finalAfter).toBe('2026-12-14');
    expect(before.lockAfter).toBe('2026-12-28');

    const final = monthWindow('2026-11', '2026-12-15', 14);
    expect(final.status).toBe('final');
    expect(final.finalThrough).toBe('2026-11-30');
    expect(final.settlingFrom).toBe('2026-12-01');
    expect(final.lockReady).toBe(false);

    expect(monthWindow('2026-11', '2026-12-28', 14).lockReady).toBe(false);
    expect(monthWindow('2026-11', '2026-12-29', 14).lockReady).toBe(true);
  });

  it('lockAfterDays 0 gives the date the screens show today ("Ready to lock after Dec 14")', () => {
    const w = monthWindow('2026-11', '2026-12-07', 0);
    expect(dayLabel(w.lockAfter)).toBe('Dec 14');
    expect(monthWindow('2026-11', '2026-12-15', 0).lockReady).toBe(true);
  });

  it('a month that has just begun has no final days', () => {
    const w = monthWindow('2026-12', '2026-12-07', 14);
    expect(w.started).toBe(true);
    expect(w.finalThrough).toBeNull();
    expect(w.settlingFrom).toBe('2026-12-01');
    expect(w.status).toBe('open');
    expect(monthWindow('2027-01', '2026-12-07', 14).started).toBe(false);
  });

  it('the first day of a month turns final on the 16th', () => {
    expect(monthWindow('2026-12', '2026-12-15', 14).finalThrough).toBeNull();
    expect(monthWindow('2026-12', '2026-12-16', 14).finalThrough).toBe('2026-12-01');
  });
});
