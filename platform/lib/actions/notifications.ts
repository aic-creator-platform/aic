'use server';
/* AIC Creator Platform: the bell's Mark all as read. Anyone signed in, for their own notifications only: the
   update is always limited to the viewer's user id, so ids from the browser can never reach someone else's. */
import { sql } from 'drizzle-orm';
import { z } from 'zod';
import { list, runAction, uuid } from '@/lib/server/action';
import { db } from '@/lib/server/db';
import { requireActor } from '@/lib/server/viewer';
import type { Fields } from './types';

const schema = z.object({
  ids: list(uuid).pipe(z.array(z.string()).max(200, 'Too many notifications at once.')),
});

/** Fields: ids (optional, one or more notification ids). With no ids, every unread notification of the signed-in
    person is marked read. Answers how many changed. */
export async function markNotificationsRead(f: Fields) {
  return runAction('markNotificationsRead', schema, f ?? {}, async (input) => {
    const v = await requireActor('admin', 'brand', 'creator');
    const ids = input.ids;
    const rows = (await db().execute(sql`
      update notifications set read_at = now()
      where user_id = ${v.userId}::uuid and read_at is null
        ${ids.length ? sql`and id = any(${'{' + ids.join(',') + '}'}::uuid[])` : sql``}
      returning id`)) as unknown as { id: string }[];
    return { changed: rows.length };
  });
}
