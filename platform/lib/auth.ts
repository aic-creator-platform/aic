/* AIC Creator Platform: who a signed-in person is, and where they land.
   Stand-in (stage 12): the role comes from the email's domain, as the static front end did
   (aic.example to admin, a brand's own *.example domain to brand, mail.example and anything else to creator).
   Stage 13 replaces roleForEmail with the account's real role from the database; nothing else changes.

   The session is two cookies, set at sign in and cleared by /sign-out: aic_role (admin | brand | creator) and
   aic_user (the email, URL-encoded). proxy.ts reads aic_role to guard /admin, /brand and /creator; the
   components/session hooks read aic_user to show the signed-in person. Stage 13 swaps them for a signed session. */

export type Role = 'admin' | 'brand' | 'creator';

export const HOME: Record<Role, string> = {
  admin: '/admin',
  brand: '/brand',
  creator: '/creator',
};

export const ROLE_COOKIE = 'aic_role';
export const USER_COOKIE = 'aic_user';
export const ROLES: Role[] = ['admin', 'brand', 'creator'];

export function isRole(v: string | undefined | null): v is Role {
  return v === 'admin' || v === 'brand' || v === 'creator';
}

export function roleForEmail(email: string): Role {
  const e = email.trim().toLowerCase();
  if (/@aic\.example$/.test(e)) return 'admin';
  if (/@[a-z]+\.example$/.test(e) && !/@mail\.example$/.test(e)) return 'brand';
  return 'creator';
}

/** the role area a path belongs to (/admin, /brand, /creator and everything under them), or null */
export function areaOf(path: string): Role | null {
  const m = /^\/(admin|brand|creator)(?:\/|$|\?|#)/.exec(path);
  return m ? (m[1] as Role) : null;
}

/** which areas a role may open: admins also see a brand's screens (the "as admin" view from Brand detail) */
export function mayOpen(role: Role, area: Role): boolean {
  return role === area || (role === 'admin' && area === 'brand');
}

/** where sign in goes: `next` when it is a path inside this app the role may open, otherwise the role's home */
export function landingFor(role: Role, next: string | null | undefined): string {
  if (!next || !next.startsWith('/') || next.startsWith('//') || next.startsWith('/\\')) return HOME[role];
  const area = areaOf(next);
  if (area && !mayOpen(role, area)) return HOME[role];
  if (!area && /^\/(sign-in|sign-out)/.test(next)) return HOME[role];
  return next;
}

/** the session cookies for document.cookie, set at sign in (path=/, SameSite=Lax, a week) */
export function sessionCookies(role: Role, email: string): string[] {
  const tail = '; Path=/; SameSite=Lax; Max-Age=604800';
  return [ROLE_COOKIE + '=' + role + tail, USER_COOKIE + '=' + encodeURIComponent(email.trim().toLowerCase()) + tail];
}

/** the toast a role's home shows after proxy.ts turned someone away (?denied=1&for=<area>) */
export const DENIED: Record<Role, string> = {
  admin: 'That page is for AIC admins only.',
  brand: 'That page is for brand teams only.',
  creator: 'That page is for creators only.',
};
