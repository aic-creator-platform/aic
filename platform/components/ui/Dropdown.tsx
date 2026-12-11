'use client';
/* AIC Creator Platform: the custom dropdown that stands in for the browser's <select> everywhere, with an icon per
   option when given. A button opens a listbox: arrow keys, Home and End move, Enter or Space choose, typing a letter
   jumps to the next option starting with it, Escape, Tab or a click outside close. The chosen value goes into a
   hidden input under `name`, so forms send it as they did with a select. Controlled with value and onChange, or
   uncontrolled with defaultValue (onChange still reports each pick).

   The list is placed with position: fixed from the button's box, so a scrolling dialog body (Create campaign,
   Invite user) never clips it; it opens upward when there's more room above, scrolls when long, and follows the
   button on scroll and resize. If an ancestor makes fixed positioning relative to itself (a transform), the
   difference is measured and corrected. While it is measured it is transparent, not hidden, so it can still take
   keyboard focus as it opens. */
import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { Icon } from '@/components/ui/Icon';
import { cx } from '@/lib/cx';

/** `group`: a heading shown above the first option of each run of options sharing it (as <optgroup>) */
export type DropdownOption = { value: string; label: string; icon?: ReactNode; disabled?: boolean; group?: string };

const GAP = 6;
const EDGE = 8;
const MAX_LIST = 320;

export function Dropdown({
  id,
  name,
  label,
  options,
  value,
  defaultValue,
  onChange,
  className,
  disabled = false,
  placeholder,
  'aria-describedby': describedBy,
  invalid = false,
}: {
  id?: string;
  name?: string;
  /** the accessible name, when no <label> points at the button */
  label?: string;
  options: DropdownOption[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  className?: string;
  disabled?: boolean;
  /** shown while the value matches no option (an empty choice) */
  placeholder?: string;
  'aria-describedby'?: string;
  /** shows the field in its error state (the field's message, linked by aria-describedby, says why) */
  invalid?: boolean;
}) {
  const [own, setOwn] = useState(defaultValue ?? (placeholder ? '' : (options[0]?.value ?? '')));
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [place, setPlace] = useState<CSSProperties>({ opacity: 0 });
  const chosen = value ?? own;
  const at = options.findIndex((o) => o.value === chosen);
  const current = at >= 0 ? options[at] : null;
  const ids = useId();
  const root = useRef<HTMLSpanElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const typed = useRef({ text: '', at: 0 });

  /* place the list under the button (or above it, when there's more room there) */
  const position = useCallback(() => {
    const b = button.current;
    const l = list.current;
    if (!b || !l) return;
    const r = b.getBoundingClientRect();
    const below = window.innerHeight - r.bottom - GAP - EDGE;
    const above = r.top - GAP - EDGE;
    const natural = Math.min(l.scrollHeight, MAX_LIST);
    const up = natural > below && above > below;
    const room = Math.max(120, up ? above : below);
    const height = Math.min(natural, room);
    const width = Math.max(r.width, Math.min(l.scrollWidth, window.innerWidth - 2 * EDGE));
    const left = Math.max(EDGE, Math.min(r.left, window.innerWidth - EDGE - width));
    const top = up ? r.top - GAP - height : r.bottom + GAP;
    // set, then measure: a transformed ancestor shifts fixed boxes, and the difference corrects it
    l.style.top = top + 'px';
    l.style.left = left + 'px';
    const got = l.getBoundingClientRect();
    const dx = got.left - left;
    const dy = got.top - top;
    setPlace({ top: top - dy, left: left - dx, minWidth: r.width, maxHeight: height, opacity: 1 });
  }, []);

  useLayoutEffect(() => {
    if (!open) return;
    position();
    list.current?.focus({ preventScroll: true });
  }, [open, position]);

  useEffect(() => {
    if (!open) return;
    const outside = (e: MouseEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const follow = (e: Event) => {
      if (list.current && e.target instanceof Node && list.current.contains(e.target)) return;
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

  /* keep the highlighted option in view */
  useEffect(() => {
    if (!open) return;
    list.current?.querySelector<HTMLElement>('#' + CSS.escape(ids + active))?.scrollIntoView({ block: 'nearest' });
  }, [active, open, ids]);

  const enabled = (i: number) => !!options[i] && !options[i].disabled;
  const step = (from: number, dir: 1 | -1) => {
    for (let i = from + dir; i >= 0 && i < options.length; i += dir) if (enabled(i)) return i;
    return from;
  };

  const show = () => {
    if (disabled || !options.length) return;
    setActive(at >= 0 ? at : step(-1, 1));
    setPlace({ opacity: 0 });
    setOpen(true);
  };
  const pick = (v: string) => {
    setOwn(v);
    if (v !== chosen) onChange?.(v);
    setOpen(false);
    button.current?.focus();
  };
  const typeAhead = (key: string, now: number) => {
    const t = typed.current;
    t.text = now - t.at > 700 ? key : t.text + key;
    t.at = now;
    const q = t.text.toLowerCase();
    const start = t.text.length === 1 ? active + 1 : active;
    for (let k = 0; k < options.length; k++) {
      const i = (start + k) % options.length;
      if (enabled(i) && options[i].label.toLowerCase().startsWith(q)) return i;
    }
    return -1;
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      setActive(step(active, e.key === 'ArrowDown' ? 1 : -1));
    } else if (e.key === 'Home' || e.key === 'End') {
      e.preventDefault();
      setActive(e.key === 'Home' ? step(-1, 1) : step(options.length, -1));
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (enabled(active)) pick(options[active].value);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      // inside a dialog, Escape closes the list, not the dialog
      e.stopPropagation();
      setOpen(false);
      button.current?.focus();
    } else if (e.key === 'Tab') {
      setOpen(false);
    } else if (e.key.length === 1 && /\S/.test(e.key)) {
      const i = typeAhead(e.key, e.timeStamp);
      if (i >= 0) setActive(i);
    }
  };

  return (
    <span className={cx('a-dd', disabled && 'is-disabled', className)} ref={root}>
      {name ? <input type="hidden" name={name} value={chosen} /> : null}
      <button
        ref={button}
        id={id}
        className="a-dd__btn"
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={label ? label + ': ' + (current?.label ?? placeholder ?? '') : undefined}
        aria-describedby={describedBy}
        data-invalid={invalid ? 'true' : undefined}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault();
            show();
          }
        }}
      >
        {current?.icon}
        <span className={cx('a-dd__label', !current && '-placeholder')}>{current?.label ?? placeholder ?? ''}</span>
        <Icon name="i-chev" />
      </button>
      {open ? (
        <ul
          ref={list}
          className="a-dd__list"
          style={place}
          role="listbox"
          tabIndex={-1}
          aria-label={label}
          aria-activedescendant={ids + active}
          onKeyDown={onKey}
        >
          {options.map((o, i) => [
            o.group && o.group !== options[i - 1]?.group ? (
              <li key={'g:' + o.group + i} role="presentation" className="a-dd__group">
                {o.group}
              </li>
            ) : null,
            <li
              key={o.value}
              id={ids + i}
              role="option"
              aria-selected={o.value === chosen}
              aria-disabled={o.disabled || undefined}
              className={cx('a-dd__opt', i === active && 'is-active', o.disabled && 'is-disabled')}
              onMouseEnter={() => !o.disabled && setActive(i)}
              onClick={() => !o.disabled && pick(o.value)}
            >
              {o.icon}
              <span>{o.label}</span>
              {o.value === chosen ? <Icon name="i-check" className="a-svg a-dd__tick" /> : null}
            </li>,
          ])}
        </ul>
      ) : null}
    </span>
  );
}
