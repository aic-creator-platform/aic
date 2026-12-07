/* AIC Creator Platform: the money settings (platform_settings key 'money') and the dates they produce for a month.

   - base: 'promoted' pays commission on the linked product's sales (salesCents); 'total' also on brand halo sales
     (totalSalesCents). Client question 4; promoted until AIC answers.
   - lockAfterDays: days after a month turns final before it may lock (default 14, so Amazon's 28-day restatement is
     in). Client question 5.
   - timezone: the timezone "today" is read in when deciding which days are final (default UTC). Client question 15.
   A change applies to open and final statements at their next recompute; approved, locked and paid ones keep theirs. */
import 'server-only';
import { getSetting, type SettingValue } from '../settings';
import { dayLabel, monthWindow, todayIn, type MonthWindow } from './dates';

export type MoneySettings = SettingValue<'money'>;

export function getMoneySettings(): Promise<MoneySettings> {
  return getSetting('money');
}

/** Where a month stands today, with the dates as the screens print them ("Ready to lock after Dec 28"). */
export interface MonthCalendar extends MonthWindow {
  finalAfterLabel: string;
  lockAfterLabel: string;
}

export async function monthCalendar(
  month: string,
  opts: { today?: string; settings?: MoneySettings } = {},
): Promise<MonthCalendar> {
  const settings = opts.settings ?? (await getMoneySettings());
  const win = monthWindow(month, opts.today ?? todayIn(settings.timezone), settings.lockAfterDays);
  return { ...win, finalAfterLabel: dayLabel(win.finalAfter), lockAfterLabel: dayLabel(win.lockAfter) };
}
