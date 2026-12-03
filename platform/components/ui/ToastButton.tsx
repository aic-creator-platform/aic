'use client';
/* AIC Creator Platform: a button whose only answer is a copy.md toast ("Test message sent to Discord"). */
import type { ComponentPropsWithoutRef } from 'react';
import { useToast } from '@/components/providers/ToastProvider';

export function ToastButton({
  message,
  children,
  ...rest
}: Omit<ComponentPropsWithoutRef<'button'>, 'onClick'> & { message: string }) {
  const toast = useToast();
  return (
    <button type="button" {...rest} onClick={() => toast(message)}>
      {children}
    </button>
  );
}
