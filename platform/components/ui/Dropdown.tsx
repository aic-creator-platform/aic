'use client';
/* AIC Creator Platform: a custom dropdown in place of the browser's <select>, with an icon per option. A button opens
   a listbox: arrow keys, Home and End move, Enter or Space choose, Escape or a click outside close. The chosen value
   goes into a hidden input under `name`, so forms send it as they did with a select. Controlled with value and
   onChange, or uncontrolled with defaultValue. */
import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Icon } from '@/components/ui/Icon';
import { cx } from '@/lib/cx';

export type DropdownOption = { value: string; label: string; icon?: ReactNode };

export function Dropdown({
  id,
  name,
  label,
  options,
  value,
  defaultValue,
  onChange,
  className,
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
}) {
  const [own, setOwn] = useState(defaultValue ?? options[0]?.value ?? '');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const chosen = value ?? own;
  const at = Math.max(
    0,
    options.findIndex((o) => o.value === chosen),
  );
  const current = options[at];
  const ids = useId();
  const root = useRef<HTMLSpanElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);

  useEffect(() => {
    if (!open) return;
    list.current?.focus();
    const outside = (e: MouseEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', outside);
    return () => document.removeEventListener('mousedown', outside);
  }, [open]);

  const show = () => {
    setActive(at);
    setOpen(true);
  };
  const pick = (v: string) => {
    setOwn(v);
    onChange?.(v);
    setOpen(false);
    button.current?.focus();
  };
  const onKey = (e: KeyboardEvent) => {
    const last = options.length - 1;
    const move: Record<string, number> = {
      ArrowDown: Math.min(active + 1, last),
      ArrowUp: Math.max(active - 1, 0),
      Home: 0,
      End: last,
    };
    if (e.key in move) {
      e.preventDefault();
      setActive(move[e.key]);
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      pick(options[active].value);
    } else if (e.key === 'Escape' || e.key === 'Tab') {
      if (e.key === 'Escape') e.preventDefault();
      setOpen(false);
      button.current?.focus();
    }
  };

  return (
    <span className={cx('a-dd', className)} ref={root}>
      {name ? <input type="hidden" name={name} value={chosen} /> : null}
      <button
        ref={button}
        id={id}
        className="a-dd__btn"
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={label ? label + ': ' + (current?.label ?? '') : undefined}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault();
            show();
          }
        }}
      >
        {current?.icon}
        <span className="a-dd__label">{current?.label}</span>
        <Icon name="i-chev" />
      </button>
      {open ? (
        <ul
          ref={list}
          className="a-dd__list"
          role="listbox"
          tabIndex={-1}
          aria-label={label}
          aria-activedescendant={ids + active}
          onKeyDown={onKey}
        >
          {options.map((o, i) => (
            <li
              key={o.value}
              id={ids + i}
              role="option"
              aria-selected={o.value === chosen}
              className={cx('a-dd__opt', i === active && 'is-active')}
              onMouseEnter={() => setActive(i)}
              onClick={() => pick(o.value)}
            >
              {o.icon}
              <span>{o.label}</span>
              {o.value === chosen ? <Icon name="i-check" className="a-svg a-dd__tick" /> : null}
            </li>
          ))}
        </ul>
      ) : null}
    </span>
  );
}
