/* AIC Creator Platform: GET /api/amazon/callback, the Login with Amazon return URL. It must be exactly this path on
   the app's origin (registered in AIC's security profile: https://app.aicattribution.com/api/amazon/callback and the
   staging twin).

   1. The person must still be signed in, as a brand user or admin.
   2. The state Amazon returns must match the nonce in this browser's state cookie, and the cookie's HMAC must match
      this session: otherwise nothing happens. The cookie is cleared on every answer, so a state works once.
   3. Amazon's error ends there: access_denied (the person said no) as 'denied', any other code as 'failed'. A
      malformed code ends there too.
   4. Otherwise the code is exchanged and the connection saved (lib/server/amazon/connect.ts).
   The person goes back to the brand settings, the admin's brand page or onboarding with ?amazon=<status>, one of:
   connected, choose-profile, no-profile, advertiser-taken, denied, expired, failed, error. No raw error text is ever
   reflected, and the response sends no Referer, so the code in this URL doesn't travel on. */
import { cookies } from 'next/headers';
import { HOME } from '@/lib/auth';
import { completeConnect, returnPath } from '@/lib/server/amazon/connect';
import { stateCookieHeader, stateCookieName, verifyState } from '@/lib/server/amazon/state';
import { ActionError, clientIp, getViewer } from '@/lib/server/viewer';

export const dynamic = 'force-dynamic';

const withStatus = (path: string, status: string) => path + (path.includes('?') ? '&' : '?') + 'amazon=' + status;

export async function GET(request: Request) {
  const go = (location: string) =>
    new Response(null, {
      status: 303,
      headers: {
        Location: location,
        'Set-Cookie': stateCookieHeader('', 0),
        'Cache-Control': 'no-store',
        'Referrer-Policy': 'no-referrer',
      },
    });

  const v = await getViewer();
  if (!v) return go('/sign-in');
  if (v.role !== 'admin' && v.role !== 'brand') return go(HOME[v.role]);

  const params = new URL(request.url).searchParams;
  const check = await verifyState({
    cookieValue: (await cookies()).get(stateCookieName())?.value,
    state: params.get('state'),
    sessionId: v.sessionId,
  });
  if (!check.ok) {
    const status = check.reason === 'missing' || check.reason === 'expired' ? 'expired' : 'error';
    return go(withStatus(await returnPath(v, null, check.returnTo), status));
  }
  const back = async (status: string) => go(withStatus(await returnPath(v, check.brandId, check.returnTo), status));

  const error = params.get('error');
  if (error) {
    // only the person saying no is "denied"; any other LwA error code is a failure, logged by its code alone (the
    // error_description is Amazon's free text and is never logged or shown)
    if (error === 'access_denied') return back('denied');
    console.warn(
      '[amazon] consent came back with error ' + JSON.stringify(error.replace(/[^a-z_]/gi, '').slice(0, 40)),
    );
    return back('failed');
  }
  const code = params.get('code') ?? '';
  if (!/^[A-Za-z0-9._~+/=-]{8,1024}$/.test(code)) return back('failed');

  try {
    return back(await completeConnect(v, check.brandId, code, { ip: await clientIp() }));
  } catch (err) {
    if (err instanceof ActionError) return back('error');
    console.error('[amazon] completing consent failed: ' + (err instanceof Error ? err.name : 'unknown'));
    return back('failed');
  }
}
