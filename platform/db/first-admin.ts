/* The first admin on an empty database. Live starts with no accounts, so nobody can send an invite from the app yet.
   This makes a one-time admin invite (7 days) and prints its link: open it to set a password. After that, admins,
   brands and creators are invited from the app (Admin > Users and roles).

     npm run db:first-admin -- --env .env.live you@example.com "Your Name"

   Reads DIRECT_DATABASE_URL (or DATABASE_URL) and APP_URL from the env file. An email that already has an account
   is refused; an open admin invite for the same email is replaced. */
import { and, eq, isNull } from 'drizzle-orm';
import { hashToken, newToken } from '@/lib/server/crypto';
import { createDb } from './client';
import { auditLog, invites, users } from './schema';

const INVITE_DAYS = 7;

const args = process.argv.slice(2);
const at = args.indexOf('--env');
if (at >= 0) {
  process.loadEnvFile(args[at + 1]);
  args.splice(at, 2);
}
const email = (args[0] ?? '').trim().toLowerCase();
const name = args.slice(1).join(' ').trim() || null;
const url = process.env.DIRECT_DATABASE_URL || process.env.DATABASE_URL || '';
const appUrl = (process.env.APP_URL ?? '').replace(/\/+$/, '');

if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
  console.error('Usage: npm run db:first-admin -- --env <env file> <email> "<name>"');
  process.exit(1);
}
if (!url || !appUrl) {
  console.error('Set DIRECT_DATABASE_URL (or DATABASE_URL) and APP_URL in the env file.');
  process.exit(1);
}

async function main() {
  const { db, client } = createDb(url, { max: 1 });
  try {
    const host = new URL(url).hostname;
    const token = newToken();
    const id = await db.transaction(async (tx) => {
      const taken = await tx.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
      if (taken.length) throw new Error('That email already has an account: sign in, or use "Forgot password".');
      await tx
        .update(invites)
        .set({ revokedAt: new Date() })
        .where(
          and(
            eq(invites.email, email),
            eq(invites.kind, 'admin'),
            isNull(invites.acceptedAt),
            isNull(invites.revokedAt),
          ),
        );
      const [row] = await tx
        .insert(invites)
        .values({
          kind: 'admin',
          email,
          name,
          tokenHash: await hashToken(token),
          expiresAt: new Date(Date.now() + INVITE_DAYS * 86_400_000),
          createdBy: null,
        })
        .returning({ id: invites.id });
      await tx.insert(auditLog).values({
        actorUserId: null,
        actorRole: null,
        action: 'user.invite',
        entityType: 'invite',
        entityId: row.id,
        after: { email, role: 'admin', brand: null, by: 'first-admin script' },
      });
      return row.id;
    });
    console.log('Admin invite ' + id + ' made on ' + host + ' for ' + email + '.');
    console.log('Open this link within ' + INVITE_DAYS + ' days to set a password (it works once):');
    console.log(appUrl + '/reset-password?invite=' + encodeURIComponent(token));
  } finally {
    await client.end();
  }
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
