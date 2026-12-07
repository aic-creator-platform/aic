/* AIC Creator Platform: fixed-window rate limits for the public forms and the brand API, counted in Postgres so
   every server instance shares them (sign-in has Better Auth's own). One atomic statement per check: no race lets a
   burst slip past the limit. */
import 'server-only';
import { sql } from 'drizzle-orm';
import { db } from './db';
import { env } from './env';
import { ActionError } from './viewer';

const enc = new TextEncoder();
let hmacKey: Promise<CryptoKey> | undefined;

/** keys hold IPs and emails, so they're stored as an HMAC under a server secret: a database reader can't reverse
    an IPv4 address by hashing all four billion of them */
async function keyOf(key: string): Promise<string> {
  hmacKey ??= crypto.subtle
    .digest('SHA-256', enc.encode('aic-limits:' + env().BETTER_AUTH_SECRET))
    .then((raw) => crypto.subtle.importKey('raw', raw, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']));
  const mac = await crypto.subtle.sign('HMAC', await hmacKey, enc.encode(key));
  return Buffer.from(mac).toString('base64url');
}

/** count one request under `key`; throws once more than `max` arrive within `windowSec` */
export async function limit(key: string, max: number, windowSec: number): Promise<void> {
  const k = await keyOf(key);
  const rows = (await db().execute(sql`
    insert into request_limits (key, count, window_start) values (${k}, 1, now())
    on conflict (key) do update set
      count = case when request_limits.window_start < now() - make_interval(secs => ${windowSec}) then 1
                   else request_limits.count + 1 end,
      window_start = case when request_limits.window_start < now() - make_interval(secs => ${windowSec}) then now()
                   else request_limits.window_start end
    returning count`)) as unknown as { count: number }[];
  if ((rows[0]?.count ?? 0) > max) {
    throw new ActionError('Too many tries. Wait a few minutes and try again.', 'rate-limited');
  }
}

/** drop counters whose window ended a day ago (run by the scheduler) */
export async function pruneLimits(): Promise<void> {
  await db().execute(sql`delete from request_limits where window_start < now() - interval '1 day'`);
}

/** a limit per visitor IP. With no trusted IP (this machine has no host in front, and production refuses to start
    without CLIENT_IP_HEADER) there's no visitor to tell apart, so only the other limits apply. */
export async function limitByIp(name: string, max: number, windowSec: number): Promise<void> {
  const { clientIp } = await import('./viewer');
  const ip = await clientIp();
  if (ip) await limit(name + ':ip:' + ip, max, windowSec);
}
