'use client';
/* AIC Creator Platform: who gets the email reports. "Add a recipient" opens a one-field form; Save adds the row
   (copy.md labels only) once addReportRecipient answers OK. */
import { useRef, useState, type FormEvent } from 'react';
import { useToast } from '@/components/providers/ToastProvider';
import { DataTable } from '@/components/table/DataTable';
import { fieldsOf, submit } from '@/lib/actions';
import { addReportRecipient } from '@/lib/actions/forms';
import { useFormCheck } from '@/lib/hooks/useFormCheck';
import type { TableData } from '@/lib/types';

const RULES = { email: { error: 'Enter an email we can reply to.' } };

export function Recipients({ data }: { data: TableData }) {
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [added, setAdded] = useState<string[]>([]);
  const input = useRef<HTMLInputElement>(null);
  const form = useFormCheck(RULES);

  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = e.currentTarget;
    if (!form.check(f) || !(await submit(addReportRecipient, fieldsOf(f)))) return;
    const email = input.current!.value.trim();
    setAdded((a) => a.concat(email));
    f.reset();
    toast('Saved');
  }

  const name = data.head.indexOf('Name');
  const email = data.head.indexOf('Email');
  const rows = data.rows.concat(added.map((a) => data.head.map((_h, i) => (i === name || i === email ? a : ''))));
  return (
    <>
      <div className="u-sectionHead -small">
        <h3>Who gets them</h3>
        <button
          className="a-link m-linkBtn"
          type="button"
          aria-expanded={open ? 'true' : 'false'}
          aria-controls="add-recipient"
          onClick={() => {
            setOpen(!open);
            if (!open) window.requestAnimationFrame(() => input.current?.focus());
          }}
        >
          Add a recipient
        </button>
      </div>
      <DataTable
        data={{ head: data.head, rows }}
        portraits={{}}
        weeks={[]}
        label="Who gets them"
        avatar="initials"
        cols="Name:person|Email:meta"
      />
      <form className="m-inlineAdd" id="add-recipient" hidden={!open} noValidate onSubmit={save} onInput={form.onInput}>
        <div className="a-field">
          <label className="a-field__label" htmlFor="rc-email">
            Email
          </label>
          <input
            ref={input}
            className="a-input"
            id="rc-email"
            name="email"
            type="email"
            autoComplete="email"
            aria-invalid={form.invalid('email')}
            aria-describedby="rc-email-err"
          />
          <p className="a-field__error" id="rc-email-err">
            {form.error('email')}
          </p>
        </div>
        <button className="a-button -primary" type="submit">
          Save
        </button>
      </form>
    </>
  );
}
