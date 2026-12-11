'use client';
/* AIC Creator Platform: one date, picked from a calendar, in place of the browser's date input. A button shows the
   date ("Dec 11, 2026"); it opens a one-month calendar in the range picker's look (m-picker): the previous and next
   month buttons, today underlined, the chosen day filled. The value goes into a hidden input under `name` as
   YYYY-MM-DD, as the date input sent it; an optional field can be cleared (an empty value).

   Keyboard: the calendar is one tab stop; arrows move a day or a week, Page Up and Page Down a month, Home and End
   the week's ends, Enter or Space pick. Escape closes and puts focus back on the button. The calendar is placed with
   position: fixed, so a scrolling dialog doesn't clip it (as the Dropdown). */
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from 'react';
import { Icon } from '@/components/ui/Icon';
import { cx } from '@/lib/cx';
import { MONTHS_LONG } from '@/lib/format';
import { addDays, calendarToday, daysInMonth, isoOf } from '@/lib/range';

const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];
const WEEKDAY_LONG = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const GAP = 6;
const EDGE = 8;

const isIso = (v: string | undefined | null): v is string => !!v && /^\d{4}-\d{2}-\d{2}$/.test(v);
const weekday = (iso: string) => new Date(iso + 'T00:00:00Z').getUTCDay();
/** "Dec 11, 2026" */
export const dateLabel = (iso: string) =>
  SHORT[+iso.slice(5, 7) - 1] + ' ' + +iso.slice(8, 10) + ', ' + iso.slice(0, 4);
const longDate = (iso: string) =>
  WEEKDAY_LONG[weekday(iso)] +
  ', ' +
  MONTHS_LONG[+iso.slice(5, 7) - 1] +
  ' ' +
  +iso.slice(8, 10) +
  ', ' +
  iso.slice(0, 4);
const shiftMonth = (iso: string, n: number) => {
  const y = +iso.slice(0, 4);
  const m = +iso.slice(5, 7) - 1 + n;
  const yy = y + Math.floor(m / 12);
  const mm = ((m % 12) + 12) % 12;
  return isoOf(yy, mm, Math.min(+iso.slice(8, 10), daysInMonth(yy, mm)));
};

export function DatePicker({
  id,
  name,
  label,
  value,
  defaultValue,
  onChange,
  min,
  max,
  optional = false,
  placeholder = 'Choose a date',
  className,
  'aria-describedby': describedBy,
  invalid = false,
}: {
  id?: string;
  name?: string;
  /** the accessible name, when no <label> points at the button */
  label?: string;
  value?: string;
  defaultValue?: string;
  onChange?: (iso: string) => void;
  min?: string;
  max?: string;
  /** an empty value is allowed, and the calendar offers Clear */
  optional?: boolean;
  placeholder?: string;
  className?: string;
  'aria-describedby'?: string;
  invalid?: boolean;
}) {
  const [own, setOwn] = useState(defaultValue ?? '');
  const chosen = value ?? own;
  const [open, setOpen] = useState(false);
  const [focus, setFocus] = useState(() => (isIso(chosen) ? chosen : calendarToday()));
  const [place, setPlace] = useState<CSSProperties>({ opacity: 0 });
  const root = useRef<HTMLSpanElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const pop = useRef<HTMLDivElement>(null);
  const days = useRef(new Map<string, HTMLButtonElement>());

  const allowed = (iso: string) => (!min || iso >= min) && (!max || iso <= max);

  const position = useCallback(() => {
    const b = button.current;
    const p = pop.current;
    if (!b || !p) return;
    const r = b.getBoundingClientRect();
    const h = p.offsetHeight;
    const w = p.offsetWidth;
    const below = window.innerHeight - r.bottom - GAP - EDGE;
    const up = h > below && r.top - GAP - EDGE > below;
    const top = up ? Math.max(EDGE, r.top - GAP - h) : r.bottom + GAP;
    const left = Math.max(EDGE, Math.min(r.left, window.innerWidth - EDGE - w));
    p.style.top = top + 'px';
    p.style.left = left + 'px';
    const got = p.getBoundingClientRect();
    setPlace({ top: top - (got.top - top), left: left - (got.left - left), opacity: 1 });
  }, []);

  useLayoutEffect(() => {
    if (!open) return;
    position();
  }, [open, position]);

  useEffect(() => {
    if (!open) return;
    const outside = (e: MouseEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const follow = (e: Event) => {
      if (pop.current && e.target instanceof Node && pop.current.contains(e.target)) return;
      position();
    };
    document.addEventListener('mousedown', outside);
    window.addEventListener('scroll', follow, true);
    window.addEventListener('resize', follow);
    return () => {
      document.removeEventListener('mousedown', outside);
      window.removeEventListener('scroll', follow, true);
      window.removeEventListener('resize', follow);
    };
  }, [open, position]);

  /* the focused day takes focus once the keyboard moves it (and when the calendar opens) */
  useEffect(() => {
    if (!open) return;
    days.current.get(focus)?.focus({ preventScroll: true });
  }, [focus, open]);

  const show = () => {
    setFocus(isIso(chosen) ? chosen : allowed(calendarToday()) ? calendarToday() : (min ?? max ?? calendarToday()));
    setPlace({ opacity: 0 });
    setOpen(true);
  };
  const close = () => {
    setOpen(false);
    button.current?.focus();
  };
  const pick = (iso: string) => {
    if (!allowed(iso)) return;
    setOwn(iso);
    if (iso !== chosen) onChange?.(iso);
    close();
  };
  const clear = () => {
    setOwn('');
    if (chosen) onChange?.('');
    close();
  };

  const onKey = (e: KeyboardEvent<HTMLButtonElement>, iso: string) => {
    const move: Record<string, string> = {
      ArrowLeft: addDays(iso, -1),
      ArrowRight: addDays(iso, 1),
      ArrowUp: addDays(iso, -7),
      ArrowDown: addDays(iso, 7),
      PageUp: shiftMonth(iso, -1),
      PageDown: shiftMonth(iso, 1),
      Home: addDays(iso, -((weekday(iso) + 6) % 7)),
      End: addDays(iso, 6 - ((weekday(iso) + 6) % 7)),
    };
    if (e.key in move) {
      e.preventDefault();
      setFocus(move[e.key]);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      close();
    }
  };

  const y = +focus.slice(0, 4);
  const m = +focus.slice(5, 7) - 1;
  const lead = (weekday(isoOf(y, m, 1)) + 6) % 7; /* weeks start on Monday */
  const cells: (string | null)[] = Array.from({ length: lead }, () => null);
  for (let d = 1; d <= daysInMonth(y, m); d++) cells.push(isoOf(y, m, d));
  while (cells.length % 7) cells.push(null);
  const weeks: (string | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  const title = MONTHS_LONG[m] + ' ' + y;
  const today = calendarToday();
  const firstOfMonth = isoOf(y, m, 1);

  return (
    <span className={cx('a-dd a-datePick', className)} ref={root}>
      {name ? <input type="hidden" name={name} value={chosen} /> : null}
      <button
        ref={button}
        id={id}
        className="a-dd__btn"
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={label ? label + ': ' + (isIso(chosen) ? dateLabel(chosen) : placeholder) : undefined}
        aria-describedby={describedBy}
        data-invalid={invalid ? 'true' : undefined}
        onClick={() => (open ? setOpen(false) : show())}
      >
        <svg className="a-svg a-datePick__cal" aria-hidden="true" viewBox="0 0 16 16">
          <rect x="2" y="3" width="12" height="11" rx="2" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <path d="M2 6.5h12M5.5 1.5v3M10.5 1.5v3" fill="none" stroke="currentColor" strokeWidth="1.5" />
        </svg>
        <span className={cx('a-dd__label', !isIso(chosen) && '-placeholder')}>
          {isIso(chosen) ? dateLabel(chosen) : placeholder}
        </span>
        <Icon name="i-chev" />
      </button>
      {open ? (
        <div
          ref={pop}
          className="a-datePick__pop m-picker"
          style={place}
          role="dialog"
          aria-label={label ?? 'Choose a date'}
        >
          <div className="m-picker__nav">
            <button
              type="button"
              className="a-iconButton m-picker__step"
              aria-label="Previous month"
              onClick={() => setFocus(shiftMonth(focus, -1))}
            >
              <svg className="a-svg -back" aria-hidden="true">
                <use href="#i-chev" />
              </svg>
            </button>
            <p className="m-picker__picked" aria-live="polite">
              {title}
            </p>
            <button
              type="button"
              className="a-iconButton m-picker__step"
              aria-label="Next month"
              onClick={() => setFocus(shiftMonth(focus, 1))}
            >
              <svg className="a-svg -fwd" aria-hidden="true">
                <use href="#i-chev" />
              </svg>
            </button>
          </div>
          <table className="m-picker__grid" aria-label={title}>
            <thead>
              <tr>
                {WEEKDAYS.map((w) => (
                  <th key={w} scope="col" abbr={w}>
                    {w}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {weeks.map((wk, i) => (
                <tr key={i}>
                  {wk.map((iso, j) =>
                    iso ? (
                      <td key={j}>
                        <button
                          ref={(el) => {
                            if (el) days.current.set(iso, el);
                            else days.current.delete(iso);
                          }}
                          type="button"
                          className={cx(
                            'm-picker__day',
                            iso === chosen && 'is-start is-end',
                            iso === today && 'is-today',
                          )}
                          tabIndex={
                            iso === focus || (focus.slice(0, 7) !== iso.slice(0, 7) && iso === firstOfMonth) ? 0 : -1
                          }
                          disabled={!allowed(iso)}
                          aria-pressed={iso === chosen ? 'true' : 'false'}
                          aria-label={longDate(iso) + (iso === today ? ', today' : '')}
                          onClick={() => pick(iso)}
                          onKeyDown={(e) => onKey(e, iso)}
                        >
                          {+iso.slice(8, 10)}
                        </button>
                      </td>
                    ) : (
                      <td key={j} />
                    ),
                  )}
                </tr>
              ))}
            </tbody>
          </table>
          <div className="a-datePick__foot">
            {allowed(today) ? (
              <button type="button" className="a-button -secondary -sm" onClick={() => pick(today)}>
                Today
              </button>
            ) : null}
            {optional && isIso(chosen) ? (
              <button type="button" className="a-button -secondary -sm" onClick={clear}>
                Clear
              </button>
            ) : null}
          </div>
        </div>
      ) : null}
    </span>
  );
}
