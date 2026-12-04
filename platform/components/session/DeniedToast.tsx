'use client';
/* AIC Creator Platform: when proxy.ts turns someone away from another role's page, it sends them to their own home
   with ?denied=1&for=<area>. This shows the toast that says why, once, then takes the flags off the URL. */
import { useEffect } from 'react';
import { useToast } from '@/components/providers/ToastProvider';
import { DENIED, isRole } from '@/lib/auth';
import { replaceSearch, useSearch } from '@/lib/hooks/useUrl';

export function DeniedToast() {
  const toast = useToast();
  const search = useSearch();
  useEffect(() => {
    if (!search) return;
    const q = new URLSearchParams(search);
    if (q.get('denied') !== '1') return;
    const area = q.get('for');
    toast(isRole(area) ? DENIED[area] : "You don't have access to that page.");
    replaceSearch({ denied: null, for: null });
  }, [search, toast]);
  return null;
}
