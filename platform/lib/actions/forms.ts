/* AIC Creator Platform: every form, confirm dialog and save button submits through one of these server actions.
   Screens import from here; each area's actions live in their own 'use server' module. A screen moves to its next
   state only when the answer is OK, and a refusal shows its message (lib/actions/index.ts). */
export type { Answer, Fields } from './types';
export * from './auth';
export * from './public';
export * from './onboarding';
export * from './amazon';
export * from './meta';
export * from './admin';
export * from './money';
export * from './brand';
export * from './notifications';
export * from './webhooks';
