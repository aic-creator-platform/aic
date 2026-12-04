'use client';
/* AIC Creator Platform: the signed-in person, read from the aic_user cookie (set at sign in, lib/auth.ts) and
   looked up in lib/data/accounts.ts (R03).

   Pages are prerendered, so the server cannot know who is signed in. useSession reads the cookie through
   useSyncExternalStore with an empty server snapshot: the server HTML and the first client render show the role's
   stand-in account (STANDIN_ACCOUNT), then React re-renders with the real one straight away. Same size slots, so
   nothing jumps. Stage 13 hands the session in from the server instead. */
import { useMemo, useSyncExternalStore } from 'react';
import { USER_COOKIE, type Role } from '@/lib/auth';
import { STANDIN_ACCOUNT, accountFor, type Account } from '@/lib/data/accounts';

function readCookie(name: string): string {
  const hit = document.cookie.split('; ').find((c) => c.startsWith(name + '='));
  if (!hit) return '';
  try {
    return decodeURIComponent(hit.slice(name.length + 1));
  } catch {
    return '';
  }
}

/* the cookie only changes at sign in and sign out, which load a new page: nothing to subscribe to */
const subscribe = () => () => {};
const serverSnapshot = () => '';

/** the signed-in email, "" on the server, during hydration and when nobody is signed in */
export function useSessionEmail(): string {
  return useSyncExternalStore(subscribe, () => readCookie(USER_COOKIE), serverSnapshot);
}

/** the signed-in account; the role's stand-in account until the cookie is read (or with no session) */
export function useSession(role: Role): Account {
  const email = useSessionEmail();
  return useMemo(() => (email ? accountFor(email) : STANDIN_ACCOUNT[role]), [email, role]);
}
