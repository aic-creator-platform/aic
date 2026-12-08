/* AIC Creator Platform: the app's database handle, one pool per server process (kept across hot reloads in
   development so they don't leak connections).

   Hosted functions (Netlify, later Workers) are frozen between visits. A connection that sat idle through a freeze
   can be dropped by the network without either side hearing about it, and the next query on it waits until the
   platform kills the request (the 502/504s on staging, 2026-12-09). So when the handle hasn't been asked for in
   a while, a fresh pool is opened. The old one isn't ended: code still holding it (a long job) keeps working, and
   its idle_timeout closes its connections once they sit unused. */
import 'server-only';
import { createDb, type Db } from '@/db/client';
import { env } from './env';

/** a pool idle longer than this is replaced, not reused */
const STALE_MS = 15_000;

type Held = { db: Db; lastUsed: number };
const holder = globalThis as unknown as { __aicPool?: Held };

export function db(): Db {
  const now = Date.now();
  const held = holder.__aicPool;
  if (held && now - held.lastUsed <= STALE_MS) {
    held.lastUsed = now;
    return held.db;
  }
  const fresh = createDb(env().DATABASE_URL).db;
  holder.__aicPool = { db: fresh, lastUsed: now };
  return fresh;
}
