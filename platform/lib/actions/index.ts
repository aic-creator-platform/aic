/* AIC Creator Platform: the client side of form submits.
   A screen calls its form's server action (lib/actions/forms.ts) with the form's fields and moves to its next
   state only when the answer is OK. */
import type { Answer, Fields } from './types';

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

/** send fields through an action and get its answer; a request that never arrives answers with a connection error */
export async function send<A extends Answer>(
  action: (f: Fields) => Promise<A>,
  fields: Fields = {},
): Promise<A | { ok: false; error: string }> {
  try {
    return await action(fields);
  } catch {
    return { ok: false, error: "We couldn't reach the server. Check your connection and try again." };
  }
}

/** send fields through an action; true when it answered OK. A failure shows its message in the toast
    (components/providers/ToastProvider.tsx listens for it), so every form tells the person why. */
export async function submit(action: (f: Fields) => Promise<Answer>, fields: Fields = {}): Promise<boolean> {
  const answer = await send(action, fields);
  if (!answer.ok && typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('aic:action-error', { detail: answer.error }));
  }
  return answer.ok;
}
