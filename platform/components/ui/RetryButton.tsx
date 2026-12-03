'use client';
/* AIC Creator Platform: Retry now for a failed Amazon sync. Every retry control on the screen says "Syncing" while
   it runs; then the toast says Sync failed, because this front end has no Amazon connection (copy.md shared
   states: no success is claimed). */
import type { ComponentPropsWithoutRef } from 'react';
import { useSyncRetry } from '@/components/providers/ChromeProvider';
import { cx } from '@/lib/cx';

export function RetryButton({
  className,
  children,
  ...rest
}: Omit<ComponentPropsWithoutRef<'button'>, 'onClick' | 'disabled'>) {
  const { syncing, retry } = useSyncRetry();
  return (
    <button
      type="button"
      {...rest}
      className={cx(className, syncing && 'is-syncing')}
      disabled={syncing}
      onClick={retry}
    >
      {syncing ? 'Syncing' : children}
    </button>
  );
}
