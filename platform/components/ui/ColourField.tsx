'use client';
/* AIC Creator Platform: a colour field in the site's own look (white-label), in place of the browser's colour
   window: a swatch button opens a small panel of brand-safe presets and a hex box. value/onChange like an input. */
import { useEffect, useId, useRef, useState } from 'react';

const PRESETS = [
  '#0E1752',
  '#1093FF',
  '#0B1233',
  '#2F9BFF',
  '#7C3AED',
  '#DB2777',
  '#DC2626',
  '#EA580C',
  '#D97706',
  '#16A34A',
  '#0D9488',
  '#475569',
];

const HEX = /^#[0-9a-f]{6}$/i;

export function ColourField({ id, value, onChange }: { id?: string; value: string; onChange: (hex: string) => void }) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(value.toUpperCase());
  const root = useRef<HTMLSpanElement>(null);
  const panel = useId();

  useEffect(() => {
    if (!open) return;
    const outside = (e: MouseEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const esc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', outside);
    document.addEventListener('keydown', esc, true);
    return () => {
      document.removeEventListener('mousedown', outside);
      document.removeEventListener('keydown', esc, true);
    };
  }, [open]);

  const pick = (hex: string) => {
    setDraft(hex.toUpperCase());
    onChange(hex.toLowerCase());
  };

  return (
    <span className="a-colour" ref={root}>
      <button
        id={id}
        type="button"
        className="a-colour__swatch"
        style={{ background: value }}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={panel}
        aria-label={'Colour ' + value.toUpperCase() + ', change'}
        onClick={() => {
          setDraft(value.toUpperCase());
          setOpen(!open);
        }}
      />
      <span className="a-colour__hex">{value.toUpperCase()}</span>
      {open ? (
        <span className="a-colour__panel" id={panel} role="dialog" aria-label="Choose a colour">
          <span className="a-colour__grid">
            {PRESETS.map((c) => (
              <button
                key={c}
                type="button"
                className="a-colour__chip"
                style={{ background: c }}
                aria-label={c}
                aria-pressed={c.toLowerCase() === value.toLowerCase()}
                onClick={() => {
                  pick(c);
                  setOpen(false);
                }}
              />
            ))}
          </span>
          <label className="a-colour__custom">
            <span>Hex</span>
            <input
              className="a-input"
              value={draft}
              maxLength={7}
              spellCheck={false}
              onChange={(e) => {
                const v = e.target.value.startsWith('#') ? e.target.value : '#' + e.target.value;
                setDraft(v.toUpperCase());
                if (HEX.test(v)) onChange(v.toLowerCase());
              }}
              aria-invalid={!HEX.test(draft)}
            />
          </label>
        </span>
      ) : null}
    </span>
  );
}
