/* AIC Creator Platform: sealing job payloads that hold personal data or links (emails, reset and invite URLs), so
   a database reader can't use them. The queue empties a sealed payload once its job is done. */
import 'server-only';
import { decryptSecret, encryptSecret } from './crypto';

export async function sealPayload(data: unknown): Promise<{ sealed: string }> {
  return { sealed: await encryptSecret(JSON.stringify(data), 'job-payload') };
}

export async function openPayload<T>(payload: Record<string, unknown>): Promise<T> {
  if (typeof payload.sealed !== 'string') return payload as T;
  return JSON.parse(await decryptSecret(payload.sealed, 'job-payload')) as T;
}
