/* AIC Creator Platform: the database connection (PostgreSQL through postgres.js and Drizzle).
   `prepare: false` because Supabase's transaction pooler (and Cloudflare Hyperdrive) don't keep prepared statements
   between transactions. The app uses lib/server/db.ts; scripts and tests call createDb themselves. */
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema';

export function createDb(url: string, options: { max?: number } = {}) {
  const client = postgres(url, {
    prepare: false,
    max: options.max ?? 10,
    idle_timeout: 20,
    connect_timeout: 10,
    // never print query parameters (they hold emails and tokens) in notices or errors
    onnotice: () => {},
  });
  return { db: drizzle(client, { schema }), client };
}

export type Db = ReturnType<typeof createDb>['db'];
/** a Drizzle transaction, for helpers that must run inside the caller's transaction */
export type Tx = Parameters<Parameters<Db['transaction']>[0]>[0];
