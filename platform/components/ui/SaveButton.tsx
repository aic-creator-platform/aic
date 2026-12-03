'use client';
/* AIC Creator Platform: a card's Save button (sync alerts, settings sections): sends the card's fields through its
   action, then "Saved" in the toast (copy.md shared toasts). The fields are the card's own, read from it at save. */
import type { ComponentPropsWithoutRef } from 'react';
import { useToast } from '@/components/providers/ToastProvider';
import { submit } from '@/lib/actions';
import type { Answer, Fields } from '@/lib/actions/forms';

export function SaveButton({
  action,
  fields,
  children,
  ...rest
}: Omit<ComponentPropsWithoutRef<'button'>, 'onClick'> & {
  action: (f: Fields) => Promise<Answer>;
  /** the fields to send, read when Save is pressed */
  fields?: () => Fields;
}) {
  const toast = useToast();
  return (
    <button type="button" {...rest} onClick={async () => (await submit(action, fields?.())) && toast('Saved')}>
      {children}
    </button>
  );
}
