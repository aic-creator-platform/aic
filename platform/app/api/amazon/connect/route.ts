/* AIC Creator Platform: GET /api/amazon/connect?brand=<id>&return=settings|onboarding
   Starts the Amazon Ads consent for a brand: a brand user for their own brand (the brand they're viewing when no
   id is given), an admin for the brand they chose. Sets the state cookie (lib/server/amazon/state.ts) and sends the
   browser to Amazon's consent page for the brand's region; in mock mode, straight to /api/amazon/callback.
   Only a navigation from this site (or a typed address) may start it: another site can't push a signed-in person
   into a consent flow. Problems come back as ?amazon=<status> on the page the person came from, never as raw error
   text. */
import { z } from 'zod';
import { HOME } from '@/lib/auth';
import { returnPath, startConnect } from '@/lib/server/amazon/connect';
import { stateCookieHeader } from '@/lib/server/amazon/state';
import { ActionError, activeBrandId, clientIp, getViewer } from '@/lib/server/viewer';

export const dynamic = 'force-dynamic';

const query = z.object({
  brand: z.uuid().optional(),
  return: z.enum(['settings', 'onboarding']).optional(),
});

const NO_STORE = { 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' };

function go(location: string, cookie?: string): Response {
  const headers = new Headers({ Location: location, ...NO_STORE });
  if (cookie) headers.append('Set-Cookie', cookie);
  return new Response(null, { status: 303, headers });
}

const withStatus = (path: string, status: string) => path + (path.includes('?') ? '&' : '?') + 'amazon=' + status;

export async function GET(request: Request) {
  const site = request.headers.get('sec-fetch-site');
  if (site !== null && site !== 'same-origin' && site !== 'none') {
    return new Response('Forbidden', { status: 403, headers: NO_STORE });
  }
  const v = await getViewer();
  if (!v) return go('/sign-in');
  if (v.role !== 'admin' && v.role !== 'brand') return go(HOME[v.role]);

  const params = new URL(request.url).searchParams;
  const parsed = query.safeParse({
    brand: params.get('brand') || undefined,
    return: params.get('return') || undefined,
  });
  const returnTo = parsed.success ? (parsed.data.return ?? 'settings') : 'settings';
  let brandId = parsed.success ? parsed.data.brand : undefined;
  if (!brandId && v.role === 'brand') brandId = (await activeBrandId(v)) ?? undefined;
  const back = async (status: string) => go(withStatus(await returnPath(v, brandId ?? null, returnTo), status));
  if (!parsed.success || !brandId) return back('error');

  try {
    const started = await startConnect(v, brandId, returnTo, { ip: await clientIp() });
    return go(started.url, stateCookieHeader(started.cookieValue, started.maxAgeSec));
  } catch (err) {
    if (err instanceof ActionError) return back(err.code === 'rate-limited' ? 'busy' : 'error');
    console.error('[amazon] starting consent failed: ' + (err instanceof Error ? err.name : 'unknown'));
    return back('error');
  }
}
