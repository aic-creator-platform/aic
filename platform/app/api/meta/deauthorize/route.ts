/* AIC Creator Platform: POST /api/meta/deauthorize, Meta's "deauthorize callback": the person removed AIC from
   their Instagram or Facebook settings. Verifies the signed_request and stops reading through their logins
   (lib/server/meta/deletion.ts). Meta expects an empty 200. */
import { handleMetaRequest, parseSignedRequest } from '@/lib/server/meta/deletion';
import { signingSecrets } from '@/lib/server/meta/provider';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  // a signed_request is a few hundred bytes: anything large is refused before it is read
  if (Number(request.headers.get('content-length') ?? 0) > 8192) return new Response(null, { status: 413 });
  let raw: string | null = null;
  try {
    raw = String((await request.formData()).get('signed_request') ?? '');
  } catch {
    raw = null;
  }
  const req = await parseSignedRequest(raw, signingSecrets());
  if (!req) return new Response(null, { status: 400 });
  await handleMetaRequest(req.user_id, req.kind, 'deauthorize');
  return new Response(null, { status: 200, headers: { 'Cache-Control': 'no-store' } });
}
