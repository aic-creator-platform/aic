/* Secrets at rest (lib/server/crypto.ts): sealed values open only with the same key and context, tampering is caught,
   and tokens are random and hashed. */
import { describe, expect, it } from 'vitest';
import { decryptSecret, encryptSecret, hashToken, newToken, safeEqual } from '@/lib/server/crypto';

describe('encryptSecret / decryptSecret', () => {
  it('round-trips, with a fresh IV each time', async () => {
    const a = await encryptSecret('refresh-token-123', 'amazon:refresh:b1');
    const b = await encryptSecret('refresh-token-123', 'amazon:refresh:b1');
    expect(a).not.toBe(b);
    expect(await decryptSecret(a, 'amazon:refresh:b1')).toBe('refresh-token-123');
  });
  it('refuses a value moved to another row (context)', async () => {
    const a = await encryptSecret('secret', 'amazon:refresh:b1');
    await expect(decryptSecret(a, 'amazon:refresh:b2')).rejects.toThrow();
  });
  it('refuses a tampered value', async () => {
    const a = await encryptSecret('secret', 'ctx');
    const parts = a.split('.');
    const data = Buffer.from(parts[3], 'base64url');
    data[0] ^= 1;
    parts[3] = data.toString('base64url');
    await expect(decryptSecret(parts.join('.'), 'ctx')).rejects.toThrow();
  });
  it('refuses a value sealed with an unknown key', async () => {
    const a = await encryptSecret('secret', 'ctx');
    const parts = a.split('.');
    parts[1] = 'deadbeef';
    await expect(decryptSecret(parts.join('.'), 'ctx')).rejects.toThrow(/no longer configured/);
  });
});

describe('tokens', () => {
  it('are long, random and URL-safe', () => {
    const t = newToken();
    expect(t).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(newToken()).not.toBe(t);
  });
  it('hash to a stable hex digest', async () => {
    expect(await hashToken('abc')).toBe(await hashToken('abc'));
    expect(await hashToken('abc')).toMatch(/^[0-9a-f]{64}$/);
  });
  it('compare safely', async () => {
    expect(await safeEqual('a-secret', 'a-secret')).toBe(true);
    expect(await safeEqual('a-secret', 'a-secreT')).toBe(false);
    expect(await safeEqual('short', 'a much longer value')).toBe(false);
  });
});
