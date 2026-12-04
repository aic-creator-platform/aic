/* AIC Creator Platform: role access for /admin, /brand and /creator (R01).
   Runs before every request under those paths, so the pages stay static: no page or layout reads cookies.
   - no session (no aic_role cookie): to /sign-in?next=<the path asked for>
   - a role that may not open the area: to that role's own home with ?denied=1&for=<area>, which shows a toast
     there (components/session/DeniedToast.tsx). Admins may open the brand screens (the "as admin" view).
   Files are never guarded: public/brand/ holds the logo and favicons (/brand/aic-mark-64.webp), so any path that
   ends in a file extension passes straight through, signed in or not.
   Stage 13 swaps the cookie for a signed session and adds brand scope on the server; the redirects stay. */
import { NextResponse, type NextRequest } from 'next/server';
import { HOME, ROLE_COOKIE, areaOf, isRole, mayOpen } from '@/lib/auth';

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  if (/\.[a-z0-9]+$/i.test(pathname)) return NextResponse.next();
  const area = areaOf(pathname);
  if (!area) return NextResponse.next();
  const role = request.cookies.get(ROLE_COOKIE)?.value;
  if (!isRole(role)) {
    const to = new URL('/sign-in', request.url);
    to.searchParams.set('next', pathname + search);
    return NextResponse.redirect(to);
  }
  if (!mayOpen(role, area)) {
    const to = new URL(HOME[role], request.url);
    to.searchParams.set('denied', '1');
    to.searchParams.set('for', area);
    return NextResponse.redirect(to);
  }
  return NextResponse.next();
}

export const config = {
  /* the role areas; proxy() lets any path with a file extension through (public/brand/ logos and icons) */
  matcher: ['/admin/:path*', '/brand/:path*', '/creator/:path*'],
};
