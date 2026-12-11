/* AIC Creator Platform: GET /api/meta/connect?kind=instagram|facebook&return=accounts|onboarding
   Starts "Sign in with Instagram" or "Sign in with Facebook" for the signed-in creator. Sets the state cookie
   (lib/server/meta/state.ts) and sends the browser to Meta's consent page; in mock mode, straight to
   /api/meta/callback. Only a navigation from this site (or a typed address) may start it. Problems come back as
   ?meta=<status> on the page the creator came from, never as raw error text. */
import { z } from 'zod';
import { HOME } from '@/lib/auth';
import { returnPath, startConnect } from '@/lib/server/meta/connect';
import { waysIn } from '@/lib/server/meta/provider';
import { stateCookieHeader } from '@/lib/server/meta/state';
import { ActionError, clientIp, getViewer } from '@/lib/server/viewer';

export const dynamic = 'force-dynamic';

const query = z.object({
  kind: z.enum(['instagram', 'facebook']),
  return: z.enum(['accounts', 'onboarding']).optional(),
});

const NO_STORE = { 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' };

function go(location: string, cookie?: string): Response {
  const headers = new Headers({ Location: location, ...NO_STORE });
  if (cookie) headers.append('Set-Cookie', cookie);
  return new Response(null, { status: 303, headers });
}

const withStatus = (path: string, status: string) => path + (path.includes('?') ? '&' : '?') + 'meta=' + status;

export async function GET(request: Request) {
  const site = request.headers.get('sec-fetch-site');
  if (site !== null && site !== 'same-origin' && site !== 'none') {
    return new Response('Forbidden', { status: 403, headers: NO_STORE });
  }
  const v = await getViewer();
  if (!v) return go('/sign-in');
  if (v.role !== 'creator') return go(HOME[v.role]);

  const params = new URL(request.url).searchParams;
  const parsed = query.safeParse({ kind: params.get('kind'), return: params.get('return') || undefined });
  const returnTo = parsed.success ? (parsed.data.return ?? 'accounts') : 'accounts';
  if (!parsed.success) return go(withStatus(returnPath(returnTo), 'error'));

  try {
    // Instagram is also read through the creator's Facebook Page: without AIC's own Instagram login, that's the way in
    const ways = waysIn();
    const kind = ways.includes(parsed.data.kind)
      ? parsed.data.kind
      : ways.includes('facebook')
        ? 'facebook'
        : parsed.data.kind;
    const started = await startConnect(v, kind, returnTo, { ip: await clientIp() });
    return go(started.url, stateCookieHeader(started.cookieValue, started.maxAgeSec));
  } catch (err) {
    if (err instanceof ActionError) {
      const status = err.code === 'rate-limited' ? 'busy' : err.code === 'conflict' ? 'unavailable' : 'error';
      return go(withStatus(returnPath(returnTo), status));
    }
    console.error('[meta] starting consent failed: ' + (err instanceof Error ? err.name : 'unknown'));
    return go(withStatus(returnPath(returnTo), 'error'));
  }
}
