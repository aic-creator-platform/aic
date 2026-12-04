/* AIC Creator Platform: sign out. Clears the session cookies (lib/auth.ts) and goes to sign in. Every "Sign out"
   link in the chrome points here. The redirect is relative, so it stays on the host the visitor used (a route
   handler's request.url can name a different one, localhost for 127.0.0.1). */
import { NextResponse } from 'next/server';
import { ROLE_COOKIE, USER_COOKIE } from '@/lib/auth';

export function GET() {
  const res = new NextResponse(null, { status: 307, headers: { Location: '/sign-in', 'Cache-Control': 'no-store' } });
  for (const name of [ROLE_COOKIE, USER_COOKIE]) {
    res.cookies.set(name, '', { path: '/', sameSite: 'lax', maxAge: 0 });
  }
  return res;
}
