/* Works out the statements for every month that has figures, as the money engine does from the admin's Recompute,
   so a freshly seeded database has finished months ready to approve, lock and pay. The scheduler only covers last
   month and this one. `npm run db:statements` (also the last step of `npm run db:seed`). Approved, locked and paid
   statements are never touched by a recompute. */
import { asc, eq } from 'drizzle-orm';
import { linkDailyMetrics, users } from '@/db/schema';
import { db } from '@/lib/server/db';
import { recomputeStatements } from '@/lib/server/money/workflow';
import type { Viewer } from '@/lib/server/viewer';

async function main() {
  const [admin] = await db().select().from(users).where(eq(users.role, 'admin')).orderBy(asc(users.createdAt)).limit(1);
  if (!admin) throw new Error('No admin account yet: seed or invite one first.');
  const [first] = await db()
    .select({ day: linkDailyMetrics.day })
    .from(linkDailyMetrics)
    .orderBy(asc(linkDailyMetrics.day))
    .limit(1);
  if (!first) {
    console.log('No figures yet: nothing to work out.');
    return;
  }
  const actor: Viewer = {
    userId: admin.id,
    sessionId: 'db-statements',
    role: 'admin',
    name: admin.name,
    email: admin.email,
    image: null,
    brandIds: [],
    creatorId: null,
  };
  const now = new Date();
  const end = now.getUTCFullYear() * 12 + now.getUTCMonth();
  let m = Number(String(first.day).slice(0, 4)) * 12 + Number(String(first.day).slice(5, 7)) - 1;
  for (; m <= end; m++) {
    const key = Math.floor(m / 12) + '-' + String((m % 12) + 1).padStart(2, '0');
    const r = await recomputeStatements(actor, key);
    console.log(`${key}: ${r.statements} statements, ${r.status}`);
  }
}

main()
  .then(() => process.exit(0))
  .catch((e) => {
    console.error(e instanceof Error ? e.message : e);
    process.exit(1);
  });
