/* Empties a LOCAL database and migrates it again: `npm run db:reset` (add --test for the test database).
   Refuses anything that isn't on this machine, so it can never run against Supabase. */
import { migrate } from 'drizzle-orm/postgres-js/migrator';
import { createDb } from './client';

const test = process.argv.includes('--test');
const url: string = (test ? process.env.TEST_DATABASE_URL : process.env.DATABASE_URL) ?? '';
if (!url) {
  console.error('Set ' + (test ? 'TEST_DATABASE_URL' : 'DATABASE_URL') + '.');
  process.exit(1);
}
const host = new URL(url).hostname;
if (host !== '127.0.0.1' && host !== 'localhost') {
  console.error('db:reset only runs against a local database (got ' + host + ').');
  process.exit(1);
}

async function main() {
  const { db, client } = createDb(url, { max: 1 });
  try {
    await client.unsafe(
      'drop schema if exists public cascade; drop schema if exists drizzle cascade; create schema public;',
    );
    await migrate(db, { migrationsFolder: './db/migrations' });
    console.log('Reset and migrated' + (test ? ' the test database.' : '.'));
  } finally {
    await client.end();
  }
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
