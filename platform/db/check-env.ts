/* Checks a live settings file the way the server will on start-up, and prints names only, never values.

     npm run env:check -- .env

   Runs the app's own settings check as production, then flags anything that must not be set on live: demo-account
   passwords, mock switches, and Netlify's secret-scan switches. */
import { env } from '@/lib/server/env';

const file = process.argv[2];
if (!file) {
  console.error('Usage: npm run env:check -- <env file>');
  process.exit(1);
}
process.loadEnvFile(file);
(process.env as Record<string, string>).NODE_ENV = 'production';

const problems: string[] = [];

try {
  env();
} catch (e) {
  problems.push(e instanceof Error ? e.message : String(e));
}

const set = (k: string) => !!(process.env[k] ?? '').trim();
for (const k of Object.keys(process.env)) {
  if (/^(SEED_|SCALE_)/.test(k) || /^SECRETS_SCAN/.test(k) || /_ALLOW_MOCK$/.test(k)) {
    if (set(k) || process.env[k] !== undefined) problems.push(k + ' must not be set on live.');
  }
}
if (process.env.APP_URL !== 'https://app.aicattribution.com')
  problems.push('APP_URL should be exactly https://app.aicattribution.com');
if (process.env.AMAZON_MODE !== 'live') problems.push('AMAZON_MODE should be live.');
if (process.env.META_MODE !== 'live') problems.push('META_MODE should be live.');
if (process.env.EMAIL_TRANSPORT !== 'resend') problems.push('EMAIL_TRANSPORT should be resend.');
if (!set('DIRECT_DATABASE_URL')) problems.push('DIRECT_DATABASE_URL is empty (needed to set up the tables).');
const pooled = process.env.DATABASE_URL ?? '';
if (pooled && !/:6543\b/.test(pooled)) problems.push('DATABASE_URL should be the transaction pooler (port 6543).');

const optional = ['GOOGLE_CLIENT_ID', 'GOOGLE_CLIENT_SECRET', 'DISCORD_CLIENT_ID', 'DISCORD_CLIENT_SECRET'];
const off = optional.filter((k) => !set(k));
if (off.length) console.log('Empty, so that sign-in stays off: ' + off.join(', '));

if (problems.length) {
  console.log('NOT READY:');
  for (const p of problems) console.log(' - ' + p);
  process.exit(1);
}
console.log("Ready: every setting passes the server's own check.");
