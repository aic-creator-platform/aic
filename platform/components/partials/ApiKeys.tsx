/* AIC Creator Platform: a brand's API keys, masked until revealed (listApiKeys, lib/data/brand.ts). With `others`,
   every other brand's keys (the admin's settings list the stand-in brand first). */
import { listAllApiKeys, listApiKeys } from '@/lib/data';
import { KeyRow } from './KeyRow';

export async function ApiKeys({ brandId, others = false }: { brandId: string; others?: boolean }) {
  const keys = others ? (await listAllApiKeys()).filter((k) => k.brandId !== brandId) : await listApiKeys(brandId);
  return (
    <div className="m-keys">
      {keys.map((k) => (
        <KeyRow
          key={k.key}
          name={k.name}
          value={k.key}
          meta={'Created ' + k.createdOn + (k.lastUsed ? ', last used ' + k.lastUsed : ', not used yet')}
        />
      ))}
    </div>
  );
}
