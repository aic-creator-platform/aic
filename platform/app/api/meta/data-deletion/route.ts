/* AIC Creator Platform: POST /api/meta/data-deletion, Meta's data deletion request callback (registered in the Meta
   app, and in its Instagram product). Verifies the signed_request (lib/server/meta/deletion.ts), deletes what AIC
   holds for that login, and answers Meta with the status page's URL and the confirmation code. */
import { handleMetaRequest, parseSignedRequest, statusUrl } from '@/lib/server/meta/deletion';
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
  if (!req)
    return Response.json({ error: 'invalid request' }, { status: 400, headers: { 'Cache-Control': 'no-store' } });
  const code = await handleMetaRequest(req.user_id, req.kind, 'data-deletion');
  return Response.json({ url: statusUrl(code), confirmation_code: code }, { headers: { 'Cache-Control': 'no-store' } });
}
