/* AIC Creator Platform: the database connection (PostgreSQL through postgres.js and Drizzle).
   `prepare: false` because Supabase's transaction pooler (and Cloudflare Hyperdrive) don't keep prepared statements
   between transactions. The app uses lib/server/db.ts; scripts and tests call createDb themselves. */
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema';

export function createDb(url: string, options: { max?: number } = {}) {
  const client = postgres(url, {
    prepare: false,
    // one query at a time per connection: Supabase's transaction pooler (port 6543) stalls for good when several
    // queries are pipelined down one connection, which happens as soon as a page runs more queries at once than the
    // pool has connections (/admin, Creators and Campaigns timed out on staging, 2026-12-09)
    max_pipeline: 1,
    max: options.max ?? 10,
    idle_timeout: 20,
    connect_timeout: 10,
    // never print query parameters (they hold emails and tokens) in notices or errors
    onnotice: () => {},
    // QUERY_LOG=1 prints each query's text (never its values), to count round trips per page
    ...(process.env.QUERY_LOG === '1'
      ? { debug: (_c: number, q: string) => console.log('[sql] ' + q.replace(/\s+/g, ' ').slice(0, 140)) }
      : {}),
  });
  return { db: drizzle(client, { schema }), client };
}

export type Db = ReturnType<typeof createDb>['db'];
/** a Drizzle transaction, for helpers that must run inside the caller's transaction */
export type Tx = Parameters<Parameters<Db['transaction']>[0]>[0];
