'use client';
/* AIC Creator Platform: a button that copies a tracking link, shows it is done for two seconds (is-done, and
   "Copied" where it has a label), and says so: in the toast by default, or through `announce` (the Copy a link
   sheet speaks in its own live line). */
import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import { useToast } from '@/components/providers/ToastProvider';
import { cx } from '@/lib/cx';
import { COPY_FAIL, useCopyToClipboard } from '@/lib/hooks/useCopyToClipboard';

type Props = Omit<ComponentPropsWithoutRef<'button'>, 'children' | 'onClick'> & {
  text: string;
  /** "Imani Brooks ManyChat": the toast says "<name> link copied" */
  name: string;
  announce?: (message: string) => void;
  children: (copied: boolean) => ReactNode;
};

export function CopyButton({ text, name, announce, className, children, ...rest }: Props) {
  const toast = useToast();
  const { copied, copy } = useCopyToClipboard();
  const say = announce ?? toast;
  return (
    <button
      type="button"
      {...rest}
      className={cx(className, copied && 'is-done')}
      onClick={async () => say((await copy(text)) ? name + ' link copied' : COPY_FAIL)}
    >
      {children(copied)}
    </button>
  );
}
