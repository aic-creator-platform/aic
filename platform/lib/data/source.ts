/* AIC Creator Platform: the stand-in sources, read only by lib/data's query functions.
   source/copy-tables.json  every table in content/copy.md, lifted word for word (site/tools/copytables.py)
   source/creators.json     the Home proof strip
   source/image-manifest.json  real image sizes and WebP widths (site/tools/images.py) */
import copyTables from './source/copy-tables.json';
import creators from './source/creators.json';
import manifest from './source/image-manifest.json';
import type { FeaturedCreator, ImageEntry, TableData } from '@/lib/types';

const TABLES = copyTables as unknown as Record<string, TableData>;

/** one copy.md table by its key; a missing key is a port mistake, so it stops the build */
export function copyTable(key: string): TableData {
  const t = TABLES[key];
  if (!t) throw new Error('no table in copy.md for key: ' + key);
  return t;
}

export const FEATURED: FeaturedCreator[] = creators as FeaturedCreator[];
export const IMAGES = manifest as unknown as Record<string, ImageEntry>;
