/* AIC Creator Platform: amounts as the screens show them.
   Money: "$1,234" then <span class="a-amount__cents">.56</span> (raised cents, a real minus). Its a-amount wrapper
   stays in the page, because its tone (-settling, -neg, -projected) belongs to the layout.
   Estimate: "about $1,230", the projected figure rounded to ten dollars. */
import { groups, moneyParts, round10 } from '@/lib/format';

export function Money({ v }: { v: number }) {
  const p = moneyParts(v);
  return (
    <>
      {(p.neg ? '−' : '') + '$' + p.dollars}
      <span className="a-amount__cents">{'.' + p.cents}</span>
    </>
  );
}

/** "about $1,230"; `currency` false for a count ("about 1,230") */
export function Estimate({ v, currency = true }: { v: number; currency?: boolean }) {
  return (
    <>
      <span className="a-amount__est">about </span>
      {(currency ? '$' : '') + groups(round10(v))}
    </>
  );
}
