/* AIC Creator Platform: a 14-day window bar as a picture: 14 days, oldest first, darker as they settle. */
import { windowTone } from '@/lib/tones';

const AGES = Array.from({ length: 14 }, (_v, k) => 14 - k);

export function DaysAged() {
  return (
    <>
      {AGES.map((age) => (
        <span key={age} className="m-window14__day" style={windowTone(age)} />
      ))}
    </>
  );
}

/** the same bar as table cells (the email reports, where layout is a table) */
export function DaysAgedTd() {
  return (
    <>
      {AGES.map((age) => (
        <td key={age} className="m-window14__day" style={windowTone(age)} />
      ))}
    </>
  );
}
