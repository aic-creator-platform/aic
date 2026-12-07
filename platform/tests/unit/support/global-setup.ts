/* Empties the LOCAL test database and applies every migration, once per run. */
import { migrate } from 'drizzle-orm/postgres-js/migrator';
import { createDb } from '../../../db/client';
import { loadTestEnv } from './env';

export default async function setup() {
  const url = loadTestEnv();
  if (!url) {
    console.warn('TEST_DATABASE_URL is not set: database tests will be skipped.');
    return;
  }
  const host = new URL(url).hostname;
  if (host !== '127.0.0.1' && host !== 'localhost') throw new Error('TEST_DATABASE_URL must be a local database');
  // create the run's database when it doesn't exist yet (TEST_DB_NAME)
  const name = new URL(url).pathname.slice(1);
  const admin = new URL(url);
  admin.pathname = '/postgres';
  const server = createDb(admin.toString(), { max: 1 });
  try {
    const found = await server.client`select 1 from pg_database where datname = ${name}`;
    if (!found.length) await server.client.unsafe('create database "' + name.replace(/"/g, '') + '"');
  } finally {
    await server.client.end();
  }
  const { db, client } = createDb(url, { max: 1 });
  try {
    await client.unsafe(
      'drop schema if exists public cascade; drop schema if exists drizzle cascade; create schema public;',
    );
    await migrate(db, { migrationsFolder: './db/migrations' });
  } finally {
    await client.end();
  }
}
