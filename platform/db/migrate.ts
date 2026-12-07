/* Applies the migrations in db/migrations, in order, once each (drizzle keeps track in drizzle.__drizzle_migrations).
   `npm run db:migrate`. On Supabase it uses DIRECT_DATABASE_URL (migrations can't run through the transaction
   pooler). Pass --test to migrate the test database instead. */
import { migrate } from 'drizzle-orm/postgres-js/migrator';
import { createDb } from './client';

const test = process.argv.includes('--test');
const url: string =
  (test ? process.env.TEST_DATABASE_URL : process.env.DIRECT_DATABASE_URL || process.env.DATABASE_URL) ?? '';
if (!url) {
  console.error(test ? 'Set TEST_DATABASE_URL.' : 'Set DATABASE_URL (or DIRECT_DATABASE_URL).');
  process.exit(1);
}

async function main() {
  const { db, client } = createDb(url, { max: 1 });
  try {
    await migrate(db, { migrationsFolder: './db/migrations' });
    console.log('Migrations applied' + (test ? ' to the test database.' : '.'));
  } finally {
    await client.end();
  }
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
