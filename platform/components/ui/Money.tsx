/* AIC Creator Platform: amounts as the screens show them.
   Money: <span class="a-amount__sym">$</span>"1,234" then <span class="a-amount__cents">.56</span> (raised cents, a real
   minus; the hero figure shows the sign and cents smaller and quieter, as Lens does). Its a-amount wrapper
   stays in the page, because its tone (-settling, -neg, -projected) belongs to the layout.
   Estimate: "about $1,230", the projected figure rounded to ten dollars. */
import { groups, moneyParts, round10 } from '@/lib/format';

/** `sym` puts the $ in its own span (a-amount__sym), for the hero figures that show it smaller, as Lens does. Off by
    default: a span boundary drops the kerning between the $ and the first digit, so plain amounts keep one run. */
export function Money({ v, sym = false }: { v: number; sym?: boolean }) {
  const p = moneyParts(v);
  return (
    <>
      {sym ? (
        <>
          {p.neg ? '−' : ''}
          <span className="a-amount__sym">$</span>
          {p.dollars}
        </>
      ) : (
        (p.neg ? '−' : '') + '$' + p.dollars
      )}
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
