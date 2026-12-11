'use client';
/* AIC Creator Platform: a form whose fields are checked (copy.md error lines), with its markup left to the page.

   <CheckedForm rules={...}> renders the form and holds the check; <CheckedInput name> carries aria-invalid and
   <FieldError name> shows its line. <FormConfirm> is a dialog's confirm button for such a form: it checks the
   form, sends its fields through the action, closes the dialog, shows the toast and may open the next dialog. */
import { createContext, useContext, useState, type ComponentPropsWithoutRef } from 'react';
import { InviteLinkDialog } from '@/components/partials/InviteLinkDialog';
import { useToast } from '@/components/providers/ToastProvider';
import { fieldsOf, send } from '@/lib/actions';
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
  action?: (f: Fields) => Promise<Answer | ({ ok: true } & Record<string, unknown>)>;
  toast?: string;
  then?: string;
}) {
  const check = useCheckedForm();
  const { close, show, markDone } = useDialogs();
  const toast = useToast();
  // an action that invites someone answers with their link: shown with a Copy button, for sending by hand
  const [link, setLink] = useState<{ name: string; url: string } | null>(null);
  return (
    <>
      <button
        type="button"
        {...rest}
        onClick={async (e) => {
          const form = e.currentTarget.form;
          if (!form || !check.check(form)) return;
          if (action) {
            const answer = await send(action, fieldsOf(form));
            if (!answer.ok) {
              window.dispatchEvent(new CustomEvent('aic:action-error', { detail: answer.error }));
              return;
            }
            const a = answer as { url?: unknown; name?: unknown };
            if (typeof a.url === 'string') setLink({ name: typeof a.name === 'string' ? a.name : 'them', url: a.url });
          }
          close();
          if (message) toast(message);
          markDone(dialog);
          if (then) show(then, undefined, true);
        }}
      >
        {children}
      </button>
      <InviteLinkDialog name={link?.name ?? ''} url={link?.url ?? null} onClose={() => setLink(null)} />
    </>
  );
}
