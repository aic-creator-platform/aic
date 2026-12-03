/* AIC Creator Platform: who a signed-in person is, and where they land.
   Stand-in (stage 12): the role comes from the email's domain, as the static front end did
   (aic.example to admin, a brand's own *.example domain to brand, mail.example and anything else to creator).
   Stage 13 replaces roleForEmail with the account's real role from the database; nothing else changes. */

export type Role = 'admin' | 'brand' | 'creator';

export const HOME: Record<Role, string> = {
  admin: '/admin',
  brand: '/brand',
  creator: '/creator',
};

export function roleForEmail(email: string): Role {
  const e = email.trim().toLowerCase();
  if (/@aic\.example$/.test(e)) return 'admin';
  if (/@[a-z]+\.example$/.test(e) && !/@mail\.example$/.test(e)) return 'brand';
  return 'creator';
}
