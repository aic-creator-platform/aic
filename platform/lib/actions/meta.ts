'use server';
/* AIC Creator Platform: Instagram and Facebook, from the creator's side. Connecting is a browser navigation to
   /api/meta/connect (consent happens on Meta's own page); disconnecting is this action. The work is in
   lib/server/meta. */
import { z } from 'zod';
import { runAction, uuid, type Answer } from '@/lib/server/action';
import { disconnect } from '@/lib/server/meta/connect';
import type { Fields } from './types';
import { clientIp, requireActor } from '@/lib/server/viewer';

/** Disconnect an Instagram or Facebook login: AIC stops reading its accounts; past figures stay. */
export async function disconnectMetaLogin(f: Fields): Promise<Answer> {
  return runAction('disconnectMetaLogin', z.object({ id: uuid }), f, async (input) => {
    const v = await requireActor('creator');
    await disconnect(v, input.id, { ip: await clientIp() });
  });
}
