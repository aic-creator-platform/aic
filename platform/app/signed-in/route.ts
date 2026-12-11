/* AIC Creator Platform: GET /signed-in, where Google and Discord send someone back after signing in. It sends them on
   to their own area (admin, brand or creator), or to the page they were trying to open (?next=, a path on this site
   only), the same way a password sign-in does. Signed out: back to the sign-in page. */
import { landingFor } from '@/lib/auth';
import { getViewer } from '@/lib/server/viewer';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const v = await getViewer();
  const next = new URL(request.url).searchParams.get('next');
  const to = v ? landingFor(v.role, next) : '/sign-in' + (next ? '?next=' + encodeURIComponent(next) : '');
  return new Response(null, { status: 303, headers: { Location: to, 'Cache-Control': 'no-store' } });
}
