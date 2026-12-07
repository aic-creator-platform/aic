/* AIC Creator Platform: sign out. Ends the session on the server (Better Auth deletes it from the database) and
   clears the cookie, then goes to sign in. Every "Sign out" link in the chrome points here.
   A sign-out link is a GET, so another site could try to sign people out by linking here. The browser says where a
   request came from (Sec-Fetch-Site); anything that isn't this site or a typed address gets a page with a Sign out
   button instead, which posts back here. The redirect is relative, so it stays on the host the visitor used. */
import { headers } from 'next/headers';
import { getAuth } from '@/lib/server/auth';

export const dynamic = 'force-dynamic';

async function signOutNow(): Promise<Response> {
  const res = await getAuth().api.signOut({ headers: await headers(), asResponse: true });
  const out = new Response(null, { status: 303, headers: { Location: '/sign-in', 'Cache-Control': 'no-store' } });
  for (const c of res.headers.getSetCookie()) out.headers.append('Set-Cookie', c);
  return out;
}

export async function GET(request: Request) {
  const site = request.headers.get('sec-fetch-site');
  if (site === null || site === 'same-origin' || site === 'none') return signOutNow();
  const html = `<!doctype html><meta charset="utf-8"><title>Sign out</title><meta name="robots" content="noindex">
<body style="font-family:Arial,sans-serif;display:grid;place-items:center;min-height:90vh;background:#0e1747;color:#fff">
<form method="post" action="/sign-out"><p>Sign out of AIC?</p><button style="padding:10px 18px;border-radius:999px;border:0;background:#1093ff;color:#060a1f;font-weight:600">Sign out</button></form>`;
  return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } });
}

export async function POST(request: Request) {
  const site = request.headers.get('sec-fetch-site');
  if (site !== null && site !== 'same-origin') return new Response('Forbidden', { status: 403 });
  return signOutNow();
}
