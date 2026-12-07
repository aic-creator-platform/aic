'use client';
/* AIC Creator Platform: the one date picker (R15). <RangePicker> is the body: presets, a two-month calendar for a
   custom range, "Compare to", then Cancel and Apply. <DateRangeButton> is the self-contained trigger with its own
   popover; it sets the nearest DateRangeProvider, or keeps a range of its own outside one.

   Keyboard: the presets are buttons; the calendar is one tab stop, the arrow keys move a day or a week, Page Up and
   Page Down a month, Home and End the week's ends, Enter or Space picks the start and then the end. Escape closes
   the popover and puts focus back on the button. */
import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { DateRangeProvider, useDateRangeMaybe } from '@/components/providers/DateRangeProvider';
import { cx } from '@/lib/cx';
import { MONTHS_LONG } from '@/lib/format';
import {
  COMPARE_LABEL,
  calendarToday,
  rangePresets,
  rangeToday,
  addDays,
  compareText,
  customRange,
  daysInMonth,
  isoOf,
  shortDate,
  type CompareMode,
  type DateRange,
} from '@/lib/range';

const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];
const WEEKDAY_LONG = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MODES: CompareMode[] = ['previous', 'lastMonth', 'none'];

/** the month a date falls in, as [year, month0] */
const monthOf = (iso: string): [number, number] => [+iso.slice(0, 4), +iso.slice(5, 7) - 1];
const shiftMonth = ([y, m]: [number, number], n: number): [number, number] => {
  const t = y * 12 + m + n;
  return [Math.floor(t / 12), ((t % 12) + 12) % 12];
};
const weekday = (iso: string) => new Date(iso + 'T00:00:00Z').getUTCDay();
const longDate = (iso: string) =>
  WEEKDAY_LONG[weekday(iso)] +
  ', ' +
  MONTHS_LONG[+iso.slice(5, 7) - 1] +
  ' ' +
  +iso.slice(8, 10) +
  ', ' +
  iso.slice(0, 4);

function Month({
  ym,
  start,
  end,
  focus,
  onPick,
  onKey,
  focusRef,
}: {
  ym: [number, number];
  start: string;
  end: string | null;
  focus: string;
  onPick: (iso: string) => void;
  onKey: (e: KeyboardEvent<HTMLButtonElement>, iso: string) => void;
  focusRef: (el: HTMLButtonElement | null, iso: string) => void;
}) {
  const [y, m] = ym;
  const n = daysInMonth(y, m);
  const lead = (weekday(isoOf(y, m, 1)) + 6) % 7; /* weeks start on Monday */
  const cells: (string | null)[] = Array.from({ length: lead }, () => null);
  for (let d = 1; d <= n; d++) cells.push(isoOf(y, m, d));
  while (cells.length % 7) cells.push(null);
  const weeks: (string | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  const title = MONTHS_LONG[m] + ' ' + y;
  const hi = end ?? start;
  return (
    <div className="m-picker__month">
      <p className="m-picker__monthName" aria-hidden="true">
        {title}
      </p>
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
              {wk.map((iso, j) => {
                if (!iso) return <td key={j} />;
                const future = iso > rangeToday();
                const inRange = iso >= start && iso <= hi;
                const edge = iso === start || iso === end;
                return (
                  <td key={j}>
                    <button
                      ref={(el) => focusRef(el, iso)}
                      type="button"
                      className={cx(
                        'm-picker__day',
                        inRange && 'is-in',
                        iso === start && 'is-start',
                        iso === hi && 'is-end',
                        iso === calendarToday() && 'is-today',
                      )}
                      tabIndex={iso === focus ? 0 : -1}
                      disabled={future}
                      aria-pressed={edge ? 'true' : 'false'}
                      aria-label={longDate(iso) + (iso === calendarToday() ? ', today' : '')}
                      onClick={() => onPick(iso)}
                      onKeyDown={(e) => onKey(e, iso)}
                    >
                      {+iso.slice(8, 10)}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** the picker's body; it changes nothing until Apply */
export function RangePicker({
  range,
  compare,
  onApply,
  onCancel,
  foot,
}: {
  range: DateRange;
  compare: CompareMode;
  onApply: (r: DateRange, c: CompareMode) => void;
  onCancel: () => void;
  /** a line under the picker (the brand: which days are still settling) */
  foot?: ReactNode;
}) {
  const [draft, setDraft] = useState<DateRange>(range);
  const [mode, setMode] = useState<CompareMode>(compare);
  /* a custom range in the making: its start, waiting for an end */
  const [pending, setPending] = useState<string | null>(null);
  const [focus, setFocus] = useState(range.end);
  const [view, setView] = useState<[number, number]>(monthOf(range.end));
  const days = useRef(new Map<string, HTMLButtonElement>());
  const moveFocus = useRef(false);
  const ids = useId();

  useEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    days.current.get(focus)?.focus();
  }, [focus, view]);

  const left = shiftMonth(view, -1);
  const shown = (iso: string) => {
    const [y, m] = monthOf(iso);
    return (y === view[0] && m === view[1]) || (y === left[0] && m === left[1]);
  };

  function pick(iso: string) {
    setFocus(iso);
    if (pending === null) {
      setPending(iso);
      setDraft(customRange(iso, iso));
    } else {
      setDraft(customRange(pending, iso));
      setPending(null);
    }
  }

  function onKey(e: KeyboardEvent<HTMLButtonElement>, iso: string) {
    const dow = (weekday(iso) + 6) % 7;
    const step: Record<string, number> = {
      ArrowLeft: -1,
      ArrowRight: 1,
      ArrowUp: -7,
      ArrowDown: 7,
      Home: -dow,
      End: 6 - dow,
    };
    let to: string | null = null;
    if (e.key in step) to = addDays(iso, step[e.key]);
    else if (e.key === 'PageUp' || e.key === 'PageDown') {
      const [y, m] = shiftMonth(monthOf(iso), e.key === 'PageUp' ? -1 : 1);
      to = isoOf(y, m, Math.min(+iso.slice(8, 10), daysInMonth(y, m)));
    }
    if (to === null) return;
    e.preventDefault();
    if (to > rangeToday()) to = rangeToday();
    if (!shown(to)) setView(to < isoOf(left[0], left[1], 1) ? monthOf(addDays(to, 31)) : monthOf(to));
    moveFocus.current = true;
    setFocus(to);
  }

  const vs = compareText(draft, mode);
  const legend = pending
    ? 'Pick the last day. Starts ' + shortDate(pending) + '.'
    : draft.dates + (draft.days > 1 ? ' (' + draft.days + ' days)' : ' (1 day)');

  return (
    <div className="m-picker__body">
      <div className="m-picker__presets" role="group" aria-label="Presets">
        {rangePresets().map((p) => (
          <button
            key={p.key}
            type="button"
            className="m-picker__preset"
            aria-pressed={draft.key === p.key ? 'true' : 'false'}
            onClick={() => {
              setPending(null);
              setDraft(p);
              setFocus(p.end);
              setView(monthOf(p.end));
            }}
          >
            <span>{p.label}</span>
            <small>{p.dates}</small>
          </button>
        ))}
        <button
          type="button"
          className="m-picker__preset"
          aria-pressed={draft.key === 'custom' ? 'true' : 'false'}
          onClick={() => {
            setDraft(customRange(draft.start, draft.end));
            moveFocus.current = true;
            setFocus(draft.end);
          }}
        >
          <span>Custom range</span>
          <small>Pick two days</small>
        </button>
      </div>
      <div className="m-picker__cal">
        <div className="m-picker__nav">
          <button
            type="button"
            className="a-iconButton m-picker__step"
            aria-label="Earlier months"
            onClick={() => setView(shiftMonth(view, -1))}
          >
            <svg className="a-svg -back" aria-hidden="true">
              <use href="#i-chev" />
            </svg>
          </button>
          <p className="m-picker__picked" id={ids + 'picked'} aria-live="polite">
            {legend}
          </p>
          <button
            type="button"
            className="a-iconButton m-picker__step"
            aria-label="Later months"
            disabled={view[0] * 12 + view[1] >= monthOf(rangeToday())[0] * 12 + monthOf(rangeToday())[1]}
            onClick={() => setView(shiftMonth(view, 1))}
          >
            <svg className="a-svg -fwd" aria-hidden="true">
              <use href="#i-chev" />
            </svg>
          </button>
        </div>
        <div className="m-picker__months" role="group" aria-describedby={ids + 'picked'} aria-label="Calendar">
          {[left, view].map((ym, k) => (
            <Month
              key={k + ':' + ym.join('-')}
              ym={ym}
              start={draft.start}
              end={pending ? null : draft.end}
              focus={shown(focus) ? focus : isoOf(ym[0], ym[1], 1)}
              onPick={pick}
              onKey={onKey}
              focusRef={(el, iso) => {
                if (el) days.current.set(iso, el);
                else days.current.delete(iso);
              }}
            />
          ))}
        </div>
      </div>
      <div className="m-picker__foot">
        <label className="m-picker__compare">
          <span>Compare to</span>
          <span className="a-select">
            <select value={mode} onChange={(e) => setMode(e.target.value as CompareMode)}>
              {MODES.map((m) => (
                <option key={m} value={m}>
                  {COMPARE_LABEL[m]}
                </option>
              ))}
            </select>
            <svg className="a-svg" aria-hidden="true">
              <use href="#i-chev" />
            </svg>
          </span>
        </label>
        <span className="m-picker__vs">{vs}</span>
        <span className="m-picker__btns">
          <button type="button" className="a-button -secondary -sm" onClick={onCancel}>
            Cancel
          </button>
          <button
            type="button"
            className="a-button -primary -sm"
            disabled={pending !== null}
            onClick={() => onApply(draft, mode)}
          >
            Apply
          </button>
        </span>
      </div>
      {foot ? <p className="m-picker__note">{foot}</p> : null}
    </div>
  );
}

function OwnButton({ align, className, foot }: { align: 'start' | 'end'; className?: string; foot?: ReactNode }) {
  const ctx = useDateRangeMaybe()!;
  const [open, setOpen] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);
  const pop = useRef<HTMLDivElement>(null);
  const id = useId();

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (pop.current?.contains(t) || btn.current?.contains(t)) return;
      setOpen(false);
    };
    document.addEventListener('pointerdown', onDown);
    const f = window.requestAnimationFrame(() =>
      pop.current?.querySelector<HTMLElement>('.m-picker__preset[aria-pressed="true"]')?.focus(),
    );
    return () => {
      document.removeEventListener('pointerdown', onDown);
      window.cancelAnimationFrame(f);
    };
  }, [open]);

  const close = (refocus = true) => {
    setOpen(false);
    if (refocus) btn.current?.focus();
  };

  return (
    <span className={cx('m-dateBtn', '-' + align, className)}>
      <button
        ref={btn}
        type="button"
        className="a-button -secondary m-dateBtn__trigger"
        aria-expanded={open ? 'true' : 'false'}
        aria-controls={id}
        aria-haspopup="dialog"
        onClick={() => setOpen((o) => !o)}
      >
        <svg className="a-svg m-dateBtn__cal" aria-hidden="true" viewBox="0 0 16 16">
          <rect x="2" y="3" width="12" height="11" rx="2" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <path d="M2 6.5h12M5.5 1.5v3M10.5 1.5v3" fill="none" stroke="currentColor" strokeWidth="1.5" />
        </svg>
        <span className="m-dateBtn__label">{ctx.range.label}</span>
        <span className="m-dateBtn__dates">{ctx.range.dates}</span>
        <svg className="a-svg m-dateBtn__chev" aria-hidden="true">
          <use href="#i-chev" />
        </svg>
      </button>
      {open ? (
        <div
          ref={pop}
          id={id}
          className="m-dateBtn__pop m-picker"
          role="dialog"
          aria-label="Date range"
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              e.stopPropagation();
              close();
            }
          }}
        >
          <RangePicker
            range={ctx.range}
            compare={ctx.compare}
            foot={foot}
            onCancel={() => close()}
            onApply={(r, c) => {
              ctx.setRange(r);
              ctx.setCompare(c);
              close();
            }}
          />
        </div>
      ) : null}
      {ctx.vs ? <span className="sr-only">{'Compared with ' + ctx.vs.slice(3)}</span> : null}
    </span>
  );
}

/** The date range button: the range's label and dates; it opens the picker in its own popover. Inside a
    DateRangeProvider it sets that provider's range (and every figure that reads it); outside one it keeps its own.
    `align` is the popover's edge under the button ('end' for a page head's right side). */
export function DateRangeButton({
  align = 'end',
  className,
  foot,
}: {
  align?: 'start' | 'end';
  className?: string;
  foot?: ReactNode;
}) {
  const ctx = useDateRangeMaybe();
  if (!ctx)
    return (
      <DateRangeProvider>
        <OwnButton align={align} className={className} foot={foot} />
      </DateRangeProvider>
    );
  return <OwnButton align={align} className={className} foot={foot} />;
}

/** "Last 30 days, Nov 3 to Dec 2" as one line of text (page metas, report titles) */
export function rangeLine(r: DateRange): string {
  return r.label + ', ' + r.dates;
}
