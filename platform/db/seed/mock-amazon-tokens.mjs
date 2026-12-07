/* Development only: gives the seeded "connected" brands a stand-in Amazon refresh token (mock-rt-...), sealed the way
   lib/server/crypto.ts seals real ones (AES-256-GCM, key id, context "amazon:refresh:<brandId>"), so the mock Amazon
   can make links and sync for them. Run: node --env-file=.env.local db/seed/mock-amazon-tokens.mjs
   Refuses anything but a local database, or a hosted demo with SEED_TARGET=hosted-demo (Amazon in test mode there). */
import { createHash, randomBytes, webcrypto } from 'node:crypto';
import postgres from 'postgres';

const url = process.env.DATABASE_URL ?? '';
const host = url ? new URL(url).hostname : '';
if (host !== '127.0.0.1' && host !== 'localhost' && process.env.SEED_TARGET !== 'hosted-demo') {
  console.error('Only for a local database, or a hosted demo with SEED_TARGET=hosted-demo.');
  process.exit(1);
}
const raw = Buffer.from(process.env.ENCRYPTION_KEY ?? '', 'base64');
if (raw.length !== 32) {
  console.error('ENCRYPTION_KEY is not set.');
  process.exit(1);
}
const keyId = createHash('sha256').update(raw).digest('hex').slice(0, 8);
const key = await webcrypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt']);
const seal = async (plain, context) => {
  const iv = webcrypto.getRandomValues(new Uint8Array(12));
  const data = await webcrypto.subtle.encrypt(
    { name: 'AES-GCM', iv, additionalData: new TextEncoder().encode(context) },
    key,
    new TextEncoder().encode(plain),
  );
  return [
    'v1',
    keyId,
    Buffer.from(iv).toString('base64url'),
    Buffer.from(new Uint8Array(data)).toString('base64url'),
  ].join('.');
};
const sql = postgres(url, { max: 1 });
const rows =
  await sql`select brand_id from amazon_connections where status = 'connected' and refresh_token_enc is null`;
for (const r of rows) {
  const enc = await seal('mock-rt-' + randomBytes(18).toString('base64url'), 'amazon:refresh:' + r.brand_id);
  await sql`update amazon_connections set refresh_token_enc = ${enc} where brand_id = ${r.brand_id}`;
}
console.log('Sealed stand-in tokens for ' + rows.length + ' connected brands.');
await sql.end();
