'use client';
/* AIC Creator Platform: commission rules. The picker loads a creator's rates and retainer (arriving from a side
   sheet, ?creator= picks that creator); each row saves on its own, a rate only from 0 to 100 (copy.md). */
import { useRef, useState } from 'react';
import { useToast } from '@/components/providers/ToastProvider';
import { Icon } from '@/components/ui/Icon';
import { submit } from '@/lib/actions';
import { saveCommissionRule } from '@/lib/actions/forms';
import { moneyText } from '@/lib/format';
import { useSearchParam } from '@/lib/hooks/useUrl';
import type { CommissionRuleView } from '@/lib/types';

type Key = 'mc' | 'lib' | 'fb' | 'ret';
type Values = Record<Key, string>;

const RATE_ERROR = 'Enter a percentage from 0 to 100.';
const ROWS: { key: Key; icon: string; label: string }[] = [
  { key: 'mc', icon: 'i-chat', label: 'ManyChat' },
  { key: 'lib', icon: 'i-bio', label: 'Link-in-bio' },
  { key: 'fb', icon: 'i-tap', label: 'Facebook bio button' },
  { key: 'ret', icon: 'i-file', label: 'Monthly retainer' },
];

/** the summary line as the page first writes it */
export function ruleSummary(r: CommissionRuleView): string {
  return (
    r.creator +
    ' earns ' +
    r.rates.mc +
    '% of ManyChat sales, ' +
    r.rates.lib +
    '% of link-in-bio sales and ' +
    r.rates.fb +
    '% of Facebook bio button sales' +
    (r.retainer > 0 ? ', plus a $' + r.retainer.toFixed(2) + ' monthly retainer.' : '.')
  );
}

const valuesOf = (r: CommissionRuleView): Values => ({
  mc: String(r.rates.mc),
  lib: String(r.rates.lib),
  fb: String(r.rates.fb),
  ret: r.retainer.toFixed(2),
});

export function CommissionRules({ rules, initial }: { rules: CommissionRuleView[]; initial: string }) {
  const toast = useToast();
  const param = useSearchParam('creator');
  const [picked, setPicked] = useState<string | null>(null);
  const fromParam = param && rules.some((r) => r.creator === param) ? param : null;
  const creator = picked ?? fromParam ?? initial;
  /* what has been saved this visit, per creator: the rates and the summary line */
  const [saved, setSaved] = useState<Record<string, { values: Values; summary: string }>>({});
  const [edits, setEdits] = useState<{ creator: string; values: Values } | null>(null);
  const [invalid, setInvalid] = useState<Partial<Record<Key, boolean>>>({});
  const [errors, setErrors] = useState<Partial<Record<Key, string>>>({});
  const inputs = useRef<Partial<Record<Key, HTMLInputElement | null>>>({});
  /* a creator loaded from the picker (or the link) shows its fields as checked */
  const loaded = picked !== null || fromParam !== null;

  const rule = rules.find((r) => r.creator === creator)!;
  const base = saved[creator]?.values ?? valuesOf(rule);
  const values = edits && edits.creator === creator ? edits.values : base;
  const summary = saved[creator]?.summary ?? ruleSummary(rule);

  function pick(name: string) {
    setPicked(name);
    setEdits(null);
    setInvalid({});
    setErrors({});
  }

  async function save(key: Key) {
    if (key !== 'ret') {
      const n = parseFloat(values[key]);
      const bad = !values[key].trim() || isNaN(n) || n < 0 || n > 100;
      setInvalid((s) => ({ ...s, [key]: bad }));
      setErrors((s) => ({ ...s, [key]: bad ? RATE_ERROR : '' }));
      if (bad) {
        inputs.current[key]?.focus();
        return;
      }
    }
    if (!(await submit(saveCommissionRule))) return;
    const ret = parseFloat(values.ret) || 0;
    const line =
      creator +
      ' earns ' +
      values.mc +
      '% of ManyChat sales, ' +
      values.lib +
      '% of link-in-bio sales and ' +
      values.fb +
      '% of Facebook bio button sales' +
      (ret > 0 ? ', plus a ' + moneyText(ret) + ' monthly retainer.' : '.');
    setSaved((s) => ({ ...s, [creator]: { values: { ...base, [key]: values[key] }, summary: line } }));
    toast('Saved');
  }

  const ariaInvalid = (k: Key) => (k in invalid ? (invalid[k] ? 'true' : 'false') : loaded ? 'false' : undefined);

  return (
    <>
      <div className="m-toolbar">
        <div className="a-field -inline">
          <label className="a-field__label" htmlFor="cr-pick">
            Creator
          </label>
          <span className="a-select">
            <select id="cr-pick" value={creator} onChange={(e) => pick(e.target.value)}>
              {rules.map((r) => (
                <option key={r.creator} value={r.creator}>
                  {r.creator}
                </option>
              ))}
            </select>
            <Icon name="i-chev" />
          </span>
        </div>
      </div>
      <div className="m-rules">
        {ROWS.map(({ key, icon, label }) => {
          const rate = key !== 'ret';
          const input = (
            <input
              ref={(el) => {
                inputs.current[key] = el;
              }}
              className="a-input"
              id={'r-' + key}
              type="text"
              inputMode="decimal"
              value={values[key]}
              onChange={(e) => setEdits({ creator, values: { ...values, [key]: e.target.value } })}
              aria-invalid={ariaInvalid(key)}
              aria-describedby={rate ? 'r-' + key + '-err' : undefined}
            />
          );
          return (
            <div className="m-rule" key={key}>
              <span className="m-rule__name">
                <span className="a-iconTile">
                  <Icon name={icon} />
                </span>
                <label htmlFor={'r-' + key}>{label}</label>
              </span>
              {rate ? (
                <span className="a-field__suffix m-rule__input">
                  {input}
                  <span aria-hidden="true">%</span>
                </span>
              ) : (
                <span className="a-field__prefix m-rule__input">
                  <span aria-hidden="true">$</span>
                  {input}
                </span>
              )}
              <button className="a-button -secondary -sm" type="button" onClick={() => save(key)}>
                Save<span className="sr-only">{' ' + label}</span>
              </button>
              <p className="a-field__error m-rule__err" id={rate ? 'r-' + key + '-err' : undefined}>
                {errors[key] ?? ''}
              </p>
            </div>
          );
        })}
        <p className="m-rules__summary" aria-live="polite">
          {summary}
        </p>
      </div>
    </>
  );
}
