/* AIC Creator Platform: the accounts people sign in with, so the header, the account menu and Profile show the
   person who actually signed in (R03). Returns stand-in data; it agrees with the Users and roles list
   (listUsers in ./admin.ts), the brand's Team tab and the creator record (getCreator in ./creator.ts).
   Plain data with no server imports: the session hooks (components/session) read it in the browser.
   Stage 13 replaces this with the signed-in user's record from the session. */
import type { Role } from '@/lib/auth';
import { roleForEmail } from '@/lib/auth';

export interface Account {
  email: string;
  name: string;
  initials: string;
  role: Role;
  /** path under public/images (in the image manifest), when the person has a photo */
  photo?: string;
  /** the brand a brand user belongs to; admins see every brand */
  brandId?: string;
  brand?: string;
  /** the creator record a creator account opens */
  creatorId?: string;
  handle?: string;
}

const HAVERLY = { brandId: 'haverly-skin', brand: 'Haverly Skin' };

export const ACCOUNTS: Account[] = [
  /* AIC staff */
  { email: 'lee@aic.example', name: 'Lee Carver', initials: 'LC', role: 'admin' },
  { email: 'talia@aic.example', name: 'Talia Brennan', initials: 'TB', role: 'admin' },
  { email: 'owen@aic.example', name: 'Owen Marchetti', initials: 'OM', role: 'admin' },
  { email: 'lydia@aic.example', name: 'Lydia Sato', initials: 'LS', role: 'admin' },
  /* Haverly Skin's team */
  { email: 'ana@haverly.example', name: 'Ana Ruiz', initials: 'AR', role: 'brand', ...HAVERLY },
  {
    email: 'nathan@haverlyskin.example',
    name: 'Nathan Ellery',
    initials: 'NE',
    role: 'brand',
    photo: 'people/person-black-jacket.jpg',
    ...HAVERLY,
  },
  { email: 'joanna@haverlyskin.example', name: 'Joanna Pike', initials: 'JP', role: 'brand', ...HAVERLY },
  { email: 'ravi@haverlyskin.example', name: 'Ravi Anand', initials: 'RA', role: 'brand', ...HAVERLY },
  /* creators */
  {
    email: 'imani@mail.example',
    name: 'Imani Brooks',
    initials: 'IB',
    role: 'creator',
    photo: 'creators/creator-gimbal-grey-square.jpg',
    creatorId: 'imani-brooks',
    handle: 'imanimakes',
  },
];

/** who each role area shows before the browser has read the session (the server-rendered page), and the stand-in
    account each role's screens are built around */
export const STANDIN_ACCOUNT: Record<Role, Account> = {
  admin: ACCOUNTS[0],
  brand: ACCOUNTS[4],
  creator: ACCOUNTS[8],
};

function initialsOf(name: string): string {
  const parts = name.split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] ?? '') + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase();
}

/** an email's own account; an email with no stand-in record still shows itself, named from its first part */
export function accountFor(email: string): Account {
  const e = email.trim().toLowerCase();
  const known = ACCOUNTS.find((a) => a.email === e);
  if (known) return known;
  const name = e
    .split('@')[0]
    .split(/[._-]+/)
    .filter(Boolean)
    .map((w) => w[0].toUpperCase() + w.slice(1))
    .join(' ');
  const role = roleForEmail(e);
  return {
    email: e,
    name: name || e,
    initials: initialsOf(name || e),
    role,
    ...(role === 'brand' ? HAVERLY : {}),
  };
}
