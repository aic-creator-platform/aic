/* AIC Creator Platform: a brand's API keys, masked until revealed (listApiKeys, lib/data/brand.ts). With `others`,
   every other brand's keys (the admin's settings list the stand-in brand first). Only the last four characters
   reach the page; the full key comes from revealApiKey after the password (R04). */
import { listAllApiKeys, listApiKeys } from '@/lib/data';
import { KeyRow } from './KeyRow';

export async function ApiKeys({ brandId, others = false }: { brandId: string; others?: boolean }) {
  const keys = others ? (await listAllApiKeys()).filter((k) => k.brandId !== brandId) : await listApiKeys(brandId);
  return (
    <div className="m-keys">
      {keys.map((k) => (
        <KeyRow
          key={k.name}
          name={k.name}
          tail={k.key.slice(-4)}
          meta={'Created ' + k.createdOn + (k.lastUsed ? ', last used ' + k.lastUsed : ', not used yet')}
        />
      ))}
    </div>
  );
}
