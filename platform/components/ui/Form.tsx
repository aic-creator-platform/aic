'use client';
/* AIC Creator Platform: a form whose fields are checked (copy.md error lines), with its markup left to the page.

   <CheckedForm rules={...}> renders the form and holds the check; <CheckedInput name> carries aria-invalid and
   <FieldError name> shows its line. <FormConfirm> is a dialog's confirm button for such a form: it checks the
   form, sends its fields through the action, closes the dialog, shows the toast and may open the next dialog. */
import { createContext, useContext, type ComponentPropsWithoutRef } from 'react';
import { useToast } from '@/components/providers/ToastProvider';
import { fieldsOf, submit } from '@/lib/actions';
import type { Answer, Fields } from '@/lib/actions/forms';
import { useFormCheck, type Rule } from '@/lib/hooks/useFormCheck';
import { useDialogs } from './Dialogs';

type Check = ReturnType<typeof useFormCheck>;
const CheckContext = createContext<Check | null>(null);

/** hands a form's check to the CheckedInput and FieldError inside it (CheckedForm, and the step forms) */
export const FormCheckProvider = CheckContext.Provider;

export function useCheckedForm(): Check {
  const c = useContext(CheckContext);
  if (!c) throw new Error('checked fields go inside <CheckedForm>');
  return c;
}

export function CheckedForm({
  rules,
  children,
  ...rest
}: Omit<ComponentPropsWithoutRef<'form'>, 'onInput'> & { rules: Record<string, Rule> }) {
  const check = useFormCheck(rules);
  return (
    <CheckContext.Provider value={check}>
      <form noValidate method="post" {...rest} onInput={check.onInput}>
        {children}
      </form>
    </CheckContext.Provider>
  );
}

export function CheckedInput({ name, ...rest }: ComponentPropsWithoutRef<'input'> & { name: string }) {
  const c = useCheckedForm();
  return <input {...rest} name={name} aria-invalid={c.invalid(name)} />;
}

export function FieldError({ name, id }: { name: string; id: string }) {
  const c = useCheckedForm();
  return (
    <p className="a-field__error" id={id}>
      {c.error(name)}
    </p>
  );
}

export function FormConfirm({
  dialog,
  action,
  toast: message,
  then,
  children,
  ...rest
}: Omit<ComponentPropsWithoutRef<'button'>, 'onClick'> & {
  dialog: string;
  action?: (f: Fields) => Promise<Answer>;
  toast?: string;
  then?: string;
}) {
  const check = useCheckedForm();
  const { close, show, markDone } = useDialogs();
  const toast = useToast();
  return (
    <button
      type="button"
      {...rest}
      onClick={async (e) => {
        const form = e.currentTarget.form;
        if (!form || !check.check(form)) return;
        if (action && !(await submit(action, fieldsOf(form)))) return;
        close();
        if (message) toast(message);
        markDone(dialog);
        if (then) show(then, undefined, true);
      }}
    >
      {children}
    </button>
  );
}
