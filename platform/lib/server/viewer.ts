/* AIC Creator Platform: who is asking, and what they may see. Every page, data function, server action and route
   handler gets the viewer from here, once per request (React cache).

   - admin: every brand and creator.
   - brand: only the brands listed for them in brand_members.
   - creator: only their own creator record.

   Every page and its metadata call requireArea() (redirects); every data function and server action checks the
   viewer itself (requireActor, assertBrand, assertCreator). The layouts call requireArea too, but a layout is not a
   guard: Next can render a page without re-running its layout (a client navigation says which layouts it already
   has), so the check has to sit with the page and the data. proxy.ts only redirects visitors with no session
   cookie at all. */
import 'server-only';
import { and, asc, eq, isNull } from 'drizzle-orm';
import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { cache } from 'react';
import { brandMembers, brands, creators, users } from '@/db/schema';
import { HOME, mayOpen, type Role } from '@/lib/auth';
import { z } from 'zod';
import { getAuth } from './auth';
import { db } from './db';
import { env } from './env';

export interface Viewer {
  userId: string;
  sessionId: string;
  role: Role;
  name: string;
  email: string;
  image: string | null;
  /** brand users: the brands they belong to (ids). Admins: empty, they see every brand. */
  brandIds: string[];
  /** creators: their creator record */
  creatorId: string | null;
}

export class ActionError extends Error {
  constructor(
    public readonly userMessage: string,
    public readonly code:
      'unauthenticated' | 'forbidden' | 'invalid' | 'conflict' | 'not-found' | 'rate-limited' = 'invalid',
  ) {
    super(userMessage);
  }
}

export const getViewer = cache(async (): Promise<Viewer | null> => {
  // the cookies as Next holds them now: a server action that just signed someone in (onboarding) re-renders the page
  // in the same request, and only cookies() sees the cookie it set; the raw request headers still carry the old ones
  const h = new Headers(await headers());
  const jar = (await cookies()).toString();
  if (jar) h.set('cookie', jar);
  else h.delete('cookie');
  const session = await getAuth().api.getSession({ headers: h });
  if (!session) return null;
  const [u] = await db()
    .select({
      id: users.id,
      role: users.role,
      name: users.name,
      email: users.email,
      image: users.image,
      deactivatedAt: users.deactivatedAt,
    })
    .from(users)
    .where(eq(users.id, session.user.id))
    .limit(1);
  if (!u || u.deactivatedAt) return null;

  let brandIds: string[] = [];
  let creatorId: string | null = null;
  if (u.role === 'brand') {
    const rows = await db()
      .select({ id: brandMembers.brandId })
      .from(brandMembers)
      .innerJoin(brands, eq(brands.id, brandMembers.brandId))
      .where(and(eq(brandMembers.userId, u.id), isNull(brands.archivedAt)))
      .orderBy(asc(brands.name));
    brandIds = rows.map((r) => r.id);
  } else if (u.role === 'creator') {
    const [c] = await db().select({ id: creators.id }).from(creators).where(eq(creators.userId, u.id)).limit(1);
    creatorId = c?.id ?? null;
  }
  return {
    userId: u.id,
    sessionId: session.session.id,
    role: u.role,
    name: u.name,
    email: u.email,
    image: u.image,
    brandIds,
    creatorId,
  };
});

/** For layouts and pages: the viewer, or a redirect (to sign in, or to their own area with the denied toast). */
export async function requireArea(area: Role, path?: string): Promise<Viewer> {
  const v = await getViewer();
  if (!v) {
    // the page asked for (proxy.ts passes it on), so signing in comes back to it
    const asked = path ?? (await headers()).get('x-aic-path') ?? undefined;
    redirect('/sign-in' + (asked ? '?next=' + encodeURIComponent(asked) : ''));
  }
  if (!mayOpen(v.role, area)) redirect(HOME[v.role] + '?denied=1&for=' + area);
  return v;
}

/** For server actions and route handlers: the viewer, when their role is one of `roles`. */
export async function requireActor(...roles: Role[]): Promise<Viewer> {
  const v = await getViewer();
  if (!v) throw new ActionError('Your session has ended. Sign in again.', 'unauthenticated');
  if (roles.length && !roles.includes(v.role)) throw new ActionError("You don't have access to that.", 'forbidden');
  return v;
}

export function canSeeBrand(v: Viewer, brandId: string): boolean {
  return v.role === 'admin' || (v.role === 'brand' && v.brandIds.includes(brandId));
}

export function assertBrand(v: Viewer, brandId: string): void {
  if (!canSeeBrand(v, brandId)) throw new ActionError("You don't have access to that brand.", 'forbidden');
}

export function assertCreator(v: Viewer, creatorId: string): void {
  if (v.role === 'admin') return;
  if (v.role === 'creator' && v.creatorId === creatorId) return;
  throw new ActionError("You don't have access to that.", 'forbidden');
}

export const BRAND_VIEW_COOKIE = 'aic_brand';

/** The brand the brand screens show: for a brand user, the one they picked (cookie) if it's theirs, else their
    first; for an admin, the one they opened "as admin" (cookie), else the first brand. Null when there is none. */
export const activeBrandId = cache(async (v: Viewer): Promise<string | null> => {
  const picked = (await cookies()).get(BRAND_VIEW_COOKIE)?.value ?? null;
  if (v.role === 'brand') {
    if (picked && v.brandIds.includes(picked)) return picked;
    return v.brandIds[0] ?? null;
  }
  if (v.role !== 'admin') return null;
  if (picked && z.uuid().safeParse(picked).success) {
    const [b] = await db().select({ id: brands.id }).from(brands).where(eq(brands.id, picked)).limit(1);
    if (b) return b.id;
  }
  const [first] = await db()
    .select({ id: brands.id })
    .from(brands)
    .where(isNull(brands.archivedAt))
    .orderBy(asc(brands.name))
    .limit(1);
  return first?.id ?? null;
});

const ipAddress = z.union([z.ipv4(), z.ipv6()]);

/** The visitor's IP, from the one header the host sets (CLIENT_IP_HEADER), for the audit log and rate limits. A
    list of addresses or anything that isn't one address counts as unknown: those can come from the visitor. */
export async function clientIp(): Promise<string | null> {
  const name = env().CLIENT_IP_HEADER;
  if (!name) return null;
  const raw = (await headers()).get(name)?.trim();
  if (!raw || raw.includes(',')) return null;
  return ipAddress.safeParse(raw).success ? raw : null;
}
