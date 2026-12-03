/* AIC Creator Platform: the client side of form submits.
   A screen calls its form's server action (lib/actions/forms.ts) with the form's fields and moves to its next
   state only when the answer is OK. */
import type { Answer, Fields } from './forms';

export * as forms from './forms';

/** a form's named fields as the server actions receive them (checked boxes only; repeated names as a list) */
export function fieldsOf(form: HTMLFormElement | null): Fields {
  const out: Fields = {};
  if (!form) return out;
  new FormData(form).forEach((value, key) => {
    const v = String(value);
    const prev = out[key];
    out[key] = prev === undefined ? v : ([] as string[]).concat(prev, v);
  });
  return out;
}

/** send fields through an action; true when it answered OK (a failed request counts as not OK) */
export async function submit(action: (f: Fields) => Promise<Answer>, fields: Fields = {}): Promise<boolean> {
  try {
    return (await action(fields)).ok;
  } catch {
    return false;
  }
}
