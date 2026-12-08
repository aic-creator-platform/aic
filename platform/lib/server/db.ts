/* AIC Creator Platform: the app's database handle, one pool per server process (kept across hot reloads in
   development so they don't leak connections). */
import 'server-only';
import { createDb, type Db } from '@/db/client';
import { env } from './env';

const holder = globalThis as unknown as { __aicDb?: Db };

export function db(): Db {
  if (!holder.__aicDb) holder.__aicDb = createDb(env().DATABASE_URL).db;
  return holder.__aicDb;
}
