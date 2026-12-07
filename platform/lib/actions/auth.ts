'use server';
/* AIC Creator Platform: sign in, forgot password and reset password (Better Auth underneath). */
import { APIError } from 'better-auth/api';
import { headers } from 'next/headers';
import { unstable_rethrow } from 'next/navigation';
import { z } from 'zod';
import { HOME, type Role } from '@/lib/auth';
import { email as emailField, runAction, safeErrorMessage } from '@/lib/server/action';
import { getAuth } from '@/lib/server/auth';
import { env } from '@/lib/server/env';
import { limit, limitByIp } from '@/lib/server/limits';
import { createAdminFromInvite } from '@/lib/server/onboarding';
import { ActionError } from '@/lib/server/viewer';
import type { Answer, Fields } from './types';

const MISMATCH = "That email and password don't match. Try again, or reset your password.";
const TOO_MANY = 'Too many tries. Wait a few minutes and try again.';

/** Sign in with email and password. Better Auth checks the password (scrypt), refuses deactivated accounts, counts
    tries per IP, and sets the session cookie. Every failure gets the same line, so it never says which part was
    wrong or whether the email has an account. */
export async function signIn(
  f: Fields,
): Promise<{ ok: true; role: Role; home: string } | { ok: false; error: string }> {
  const parsed = z
    .object({ email: emailField(MISMATCH), password: z.string().min(1, MISMATCH).max(200, MISMATCH) })
    .safeParse(f);
  if (!parsed.success) return { ok: false, error: MISMATCH };
  try {
    // Better Auth's own limits only cover its HTTP routes, so the action counts tries itself: per IP, and per email
    // (which stops guessing spread across many IPs)
    await limitByIp('signin', 10, 60);
    await limit('signin:email:' + parsed.data.email, 10, 15 * 60);
    const res = await getAuth().api.signInEmail({
      body: { email: parsed.data.email, password: parsed.data.password, rememberMe: true },
      headers: await headers(),
    });
    const role = (res.user as unknown as { role: Role }).role;
    return { ok: true, role, home: HOME[role] };
  } catch (err) {
    unstable_rethrow(err);
    if (err instanceof ActionError) return { ok: false, error: err.code === 'rate-limited' ? TOO_MANY : MISMATCH };
    if (err instanceof APIError) return { ok: false, error: err.statusCode === 429 ? TOO_MANY : MISMATCH };
    console.error('[action] signIn failed: ' + safeErrorMessage(err));
    return { ok: false, error: 'Something went wrong. Try again in a moment.' };
  }
}

/** Forgot password: always answers OK, so the form never reveals whether an email has an account. Better Auth
    queues the reset email only when it does. */
export async function requestPasswordReset(f: Fields): Promise<Answer> {
  return runAction('requestPasswordReset', z.object({ email: emailField() }), f, async ({ email }) => {
    await limitByIp('reset', 10, 15 * 60);
    await limit('reset:email:' + email, 3, 60 * 60);
    try {
      await getAuth().api.requestPasswordReset({
        body: { email, redirectTo: env().APP_URL + '/reset-password' },
        headers: await headers(),
      });
    } catch (err) {
      if (err instanceof APIError && err.statusCode === 429) throw new ActionError(TOO_MANY, 'rate-limited');
      // any other answer is kept to ourselves: the person sees the same "check your email" step
    }
  });
}

/** Set a new password from the emailed link (?token= on /reset-password); every session is signed out after. The
    same page sets a first password for an invited admin (?invite=), which creates their account. */
export async function setNewPassword(f: Fields): Promise<Answer> {
  const schema = z
    .object({
      token: z.string().max(500).optional(),
      invite: z.string().max(500).optional(),
      new_password: z
        .string()
        .min(10, 'Use at least 10 characters for your password.')
        .max(128, 'Use at most 128 characters.'),
      new_password_again: z.string(),
    })
    .refine((v) => v.new_password === v.new_password_again, { message: "The passwords don't match." })
    .refine((v) => (v.token && v.token.length >= 8) || (v.invite && v.invite.length >= 20), {
      message: 'This link has expired. Send a new link from Forgot password.',
    });
  return runAction('setNewPassword', schema, f, async ({ token, invite, new_password }) => {
    await limitByIp('reset-set', 10, 15 * 60);
    if (invite) {
      await createAdminFromInvite(invite, new_password);
      return;
    }
    try {
      await getAuth().api.resetPassword({
        body: { newPassword: new_password, token: token! },
        headers: await headers(),
      });
    } catch (err) {
      if (err instanceof APIError && err.statusCode === 429) throw new ActionError(TOO_MANY, 'rate-limited');
      if (err instanceof APIError) {
        throw new ActionError('This link has expired or was already used. Send a new link from Forgot password.');
      }
      throw err;
    }
  });
}

/** which "Continue with" buttons the sign-in page shows */
export async function signInProviders(_f: Fields): Promise<{ ok: true; providers: ('google' | 'discord')[] }> {
  const { socialProviders } = await import('@/lib/server/auth');
  return { ok: true, providers: socialProviders() };
}
