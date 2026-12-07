'use client';
/* AIC Creator Platform: the signed-in person for the header, the account menu and Profile (R03), from the session
   the area's layout read on the server (SessionProvider). Outside a signed-in area there is no session, and the
   role's stand-in account is shown (only the public previews use that). */
import { useContext } from 'react';
import type { Role } from '@/lib/auth';
import { STANDIN_ACCOUNT, type Account } from '@/lib/data/accounts';
import { SessionContext } from './SessionProvider';

/** the signed-in email, "" when nobody is signed in */
export function useSessionEmail(): string {
  return useContext(SessionContext)?.email ?? '';
}

/** the signed-in account (the role's stand-in account when there is no session) */
export function useSession(role: Role): Account {
  return useContext(SessionContext) ?? STANDIN_ACCOUNT[role];
}
