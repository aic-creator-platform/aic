'use server';
/* AIC Creator Platform: the subscription hook's signing secret, for admins. The receiver needs the secret to check
   each event's X-AIC-Signature, so an admin can see it (each look audited) or rotate it (the old one stops working at
   once). Both are rate limited per admin. */
import { z } from 'zod';
import { runAction } from '@/lib/server/action';
import { limit } from '@/lib/server/limits';
import { revealSigningSecret, rotateSigningSecret } from '@/lib/server/webhooks';
import { requireActor } from '@/lib/server/viewer';
import type { Fields } from './types';

type SecretAnswer = { ok: true; secret: string } | { ok: false; error: string };

/** the signing secret (made on first use) */
export async function showWebhookSecret(_f: Fields): Promise<SecretAnswer> {
  return runAction('showWebhookSecret', z.object({}), {}, async () => {
    const actor = await requireActor('admin');
    await limit('webhook-secret:' + actor.userId, 20, 60 * 60);
    return { secret: await revealSigningSecret(actor) };
  });
}

/** a new signing secret; the old one stops working at once */
export async function rotateWebhookSecret(_f: Fields): Promise<SecretAnswer> {
  return runAction('rotateWebhookSecret', z.object({}), {}, async () => {
    const actor = await requireActor('admin');
    await limit('webhook-secret:' + actor.userId, 20, 60 * 60);
    return { secret: await rotateSigningSecret(actor) };
  });
}
