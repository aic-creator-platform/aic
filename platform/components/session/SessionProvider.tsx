'use client';
/* AIC Creator Platform: the signed-in person, handed down by each area's layout from the server session
   (lib/server/viewer.ts). The browser never decides who is signed in. */
import { createContext, type ReactNode } from 'react';
import type { Account } from '@/lib/data/accounts';

export const SessionContext = createContext<Account | null>(null);

export function SessionProvider({ me, children }: { me: Account; children: ReactNode }) {
  return <SessionContext.Provider value={me}>{children}</SessionContext.Provider>;
}
