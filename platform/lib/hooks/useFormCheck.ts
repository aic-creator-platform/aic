'use client';
/* AIC Creator Platform: form checks with copy.md's error lines, as React state.

   A form declares its rules by field name, in the order the fields appear. check(form) runs them on submit:
   every checked field gets aria-invalid, each failing one shows its error, and focus goes to the first that
   failed. Editing a field clears its own error (onInput on the form). Values are read from the form itself, so
   the fields stay uncontrolled, as plain HTML forms. */
import { useCallback, useState, type FormEvent } from 'react';

export const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export type Rule = {
  error: string;
  /** a group of checkboxes or radios (a fieldset): at least one checked */
  group?: boolean;
  /** must equal another field's value (password again) */
  match?: string;
  /** a number from 0 to max (a commission rate) */
  max?: number;
};

type Field = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

function fieldOf(form: HTMLFormElement, name: string): Field | null {
  const el = form.elements.namedItem(name);
  if (!el) return null;
  return (el instanceof RadioNodeList ? el[0] : el) as Field;
}

/** every checkbox or radio of a group, from the form's own field list */
function groupOf(form: HTMLFormElement, name: string): HTMLInputElement[] {
  const el = form.elements.namedItem(name);
  if (!el) return [];
  return (el instanceof RadioNodeList ? Array.from(el) : [el]) as HTMLInputElement[];
}

function failing(form: HTMLFormElement, name: string, rule: Rule): boolean {
  if (rule.group) return !groupOf(form, name).some((i) => i.checked);
  const f = fieldOf(form, name);
  if (!f) return false;
  const v = f.value.trim();
  if (!v) return true;
  if (f instanceof HTMLInputElement && f.type === 'email' && !EMAIL.test(v)) return true;
  if (rule.match !== undefined && f.value !== (fieldOf(form, rule.match)?.value ?? undefined)) return true;
  if (rule.max !== undefined) {
    const n = parseFloat(f.value);
    if (isNaN(n) || n < 0 || n > rule.max) return true;
  }
  return false;
}

export function useFormCheck(rules: Record<string, Rule>) {
  const [invalid, setInvalid] = useState<Record<string, boolean>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});

  /** run the rules (all, or `only` these fields); true when the form can go */
  const check = useCallback(
    (form: HTMLFormElement, only?: string[]) => {
      const names = Object.keys(rules).filter((n) => !only || only.includes(n));
      const nextInvalid: Record<string, boolean> = {};
      const nextErrors: Record<string, string> = {};
      let first: string | null = null;
      for (const name of names) {
        const bad = failing(form, name, rules[name]);
        if (!rules[name].group) nextInvalid[name] = bad;
        nextErrors[name] = bad ? rules[name].error : '';
        if (bad && first === null) first = name;
      }
      setInvalid((s) => ({ ...s, ...nextInvalid }));
      setErrors((s) => ({ ...s, ...nextErrors }));
      if (first !== null) {
        const r = rules[first];
        const target = r.group ? groupOf(form, first)[0] : fieldOf(form, first);
        target?.focus();
      }
      return first === null;
    },
    [rules],
  );

  /** clear the edited field's own error */
  const onInput = useCallback(
    (e: FormEvent<HTMLElement>) => {
      const name = (e.target as Field).name;
      if (!name || !(name in rules)) return;
      setErrors((s) => (s[name] ? { ...s, [name]: '' } : s));
      if (!rules[name].group) setInvalid((s) => (s[name] === false ? s : { ...s, [name]: false }));
    },
    [rules],
  );

  return {
    check,
    onInput,
    /** aria-invalid for a field: absent until the first check, then "true" or "false" */
    invalid: (name: string): 'true' | 'false' | undefined =>
      name in invalid ? (invalid[name] ? 'true' : 'false') : undefined,
    error: (name: string) => errors[name] ?? '',
    reset: () => {
      setInvalid({});
      setErrors({});
    },
  };
}
