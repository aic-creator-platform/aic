'use client';
/* AIC Creator Platform: the signed-in person's name, email, initials and avatar, for the header, the account menu
   and Profile (R03). Each takes the role area it sits in, so the server HTML shows that role's stand-in account
   until the browser has read the session (components/session/useSession.ts). */
import { Img } from '@/components/media/Img';
import type { Role } from '@/lib/auth';
import { useSession } from './useSession';

type MeProps = { role: Role };

export function MeName({ role }: MeProps) {
  return <>{useSession(role).name}</>;
}

export function MeFirstName({ role }: MeProps) {
  return <>{useSession(role).name.split(' ')[0]}</>;
}

export function MeEmail({ role }: MeProps) {
  return <>{useSession(role).email}</>;
}

export function MeInitials({ role }: MeProps) {
  return <>{useSession(role).initials}</>;
}

/** the line under the name: an admin's email, a brand user's brand, a creator's @handle (or email) */
export function MeSub({ role }: MeProps) {
  const me = useSession(role);
  return (
    <>
      {me.role === 'brand' ? (me.brand ?? me.email) : me.role === 'creator' && me.handle ? '@' + me.handle : me.email}
    </>
  );
}

/** the photo when the account has one, otherwise the initials tile */
export function MeAvatar({
  role,
  photoClass = 'a-avatar',
  initialsClass = 'a-initials',
  sizes = '32px',
  loading = 'lazy',
}: MeProps & { photoClass?: string; initialsClass?: string; sizes?: string; loading?: 'lazy' | 'eager' }) {
  const me = useSession(role);
  if (me.photo) return <Img src={me.photo} alt="" className={photoClass} sizes={sizes} loading={loading} />;
  return (
    <span className={initialsClass} aria-hidden="true">
      {me.initials}
    </span>
  );
}
