/* drizzle-kit: `npm run db:generate` writes a migration from the schema; `npm run db:migrate` applies them.
   Migrations use the direct connection (DIRECT_DATABASE_URL on Supabase), not the transaction pooler. */
import { defineConfig } from 'drizzle-kit';

try {
  process.loadEnvFile('.env.local');
} catch {
  // no .env.local: the variables come from the environment (CI, the host)
}

const url = process.env.DIRECT_DATABASE_URL || process.env.DATABASE_URL;
if (!url) throw new Error('Set DATABASE_URL (or DIRECT_DATABASE_URL) before running drizzle-kit.');

export default defineConfig({
  schema: './db/schema/index.ts',
  out: './db/migrations',
  dialect: 'postgresql',
  dbCredentials: { url },
  strict: true,
  verbose: true,
});
