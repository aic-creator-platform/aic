/* AIC Creator Platform: the 14-day window bar's tones, as a CSS custom property on each day (--a).

   windowTone: a day of the window by age (14 = oldest, 1 = newest). Older days are more settled, so darker.
   saleTone: the day of one sale's own window (1 = the click, 14 = final). Every one-sale bar (the hero thread,
   purchase windows, the 14-day line) uses the same tones, filling left to right and darkening as it closes. */
import type { CSSProperties } from 'react';

export function windowTone(age: number): CSSProperties {
  return { '--a': (0.12 + (age - 1) * (0.73 / 13)).toFixed(2) } as CSSProperties;
}

export function saleTone(day: number): CSSProperties {
  return { '--a': (0.34 + (day - 1) * (0.56 / 13)).toFixed(2) } as CSSProperties;
}

/** a window day's accessible name: "Nov 24, day 9 of 14, $1,464.42 reported so far" for day k of n (oldest first) */
export function windowDayLabel(day: string, k: number, n: number, amount: string): string {
  return day + ', day ' + (n - k) + ' of ' + n + ', ' + amount + ' reported so far';
}
