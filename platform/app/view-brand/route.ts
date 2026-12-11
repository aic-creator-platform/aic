/* AIC Creator Platform: GET /view-brand?brand=<slug or id>&to=<brand page>
   Opens a brand's own screens for the brand chosen: an admin from a brand's admin page ("View as brand"), or a brand
   user who belongs to several brands. It records the choice (the aic_brand cookie that activeBrandId reads) and goes
   to /brand, or to one of its pages (?to=creators). A brand the person can't see, or any other trouble, goes back
   to their own home. Signed out: to sign-in. */
import { eq, or } from 'drizzle-orm';
import { brands } from '@/db/schema';
import { HOME } from '@/lib/auth';
import { db } from '@/lib/server/db';
import { env } from '@/lib/server/env';
import { BRAND_VIEW_COOKIE, canSeeBrand, getViewer } from '@/lib/server/viewer';

export const dynamic = 'force-dynamic';

const PAGES = new Set(['campaigns', 'creators', 'media', 'links', 'reports', 'settings']);

export async function GET(request: Request) {
  const go = (to: string, cookie?: string) => {
    const headers = new Headers({ Location: to, 'Cache-Control': 'no-store' });
    if (cookie) headers.append('Set-Cookie', cookie);
    return new Response(null, { status: 303, headers });
  };
  const v = await getViewer();
  if (!v) return go('/sign-in');
  const params = new URL(request.url).searchParams;
  const ref = (params.get('brand') ?? '').slice(0, 120);
  const isId = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(ref);
  const [b] = ref
    ? await db()
        .select({ id: brands.id })
        .from(brands)
        .where(isId ? or(eq(brands.id, ref), eq(brands.slug, ref)) : eq(brands.slug, ref))
        .limit(1)
    : [];
  if (!b || !canSeeBrand(v, b.id)) return go(HOME[v.role]);
  const to = params.get('to') ?? '';
  const path = '/brand' + (PAGES.has(to) ? '/' + to : '') + (v.role === 'admin' ? '?as=admin' : '');
  const secure = env().APP_URL.startsWith('https://');
  const cookie = `${BRAND_VIEW_COOKIE}=${b.id}; Path=/; Max-Age=${60 * 60 * 24 * 30}; HttpOnly; SameSite=Lax${secure ? '; Secure' : ''}`;
  return go(path, cookie);
}
