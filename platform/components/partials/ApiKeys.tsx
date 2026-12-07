/* AIC Creator Platform: a brand's live API keys by name and prefix (listApiKeys, lib/data/brand.ts). With `others`,
   every other brand's keys too (the admin's settings). Keys are shown in full only once, when created. */
import { listAllApiKeys, listApiKeys } from '@/lib/data';
import { KeyRow } from './KeyRow';

export async function ApiKeys({ brandId, others = false }: { brandId: string; others?: boolean }) {
  const own = await listApiKeys(brandId);
  const ownIds = new Set(own.map((k) => k.id));
  // `brandId` may be a slug: compare by key id, so the brand's own keys never show twice
  const keys = others ? (await listAllApiKeys()).filter((k) => !ownIds.has(k.id)) : own;
  return (
    <div className="m-keys">
      {keys.map((k) => (
        <KeyRow
          key={k.id}
          id={k.id}
          name={k.name}
          prefix={k.prefix}
          meta={'Created ' + k.createdOn + (k.lastUsed ? ', last used ' + k.lastUsed : ', not used yet')}
        />
      ))}
    </div>
  );
}
