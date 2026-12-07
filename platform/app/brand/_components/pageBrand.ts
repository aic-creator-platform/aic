/* AIC Creator Platform: the brand a brand screen shows. Every brand page and its metadata call this: it guards the
   page (requireArea) and answers the viewer's own brand (a brand user's, or the one an admin opened "as admin"),
   never an id from the URL. */
import 'server-only';
import { notFound } from 'next/navigation';
import { activeBrandId, requireArea } from '@/lib/server/viewer';

export async function pageBrand(path?: string): Promise<string> {
  const v = await requireArea('brand', path);
  const id = await activeBrandId(v);
  if (!id) notFound();
  return id;
}
