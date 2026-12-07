/* AIC Creator Platform: reading a Postgres unique violation (Drizzle wraps the driver's error in `cause`). Only the
   constraint's name is used: the error's text and values never reach a person. */
import 'server-only';

/** the name of the unique constraint `err` broke, '' when the driver didn't say, or null when it isn't one */
export function violatedUnique(err: unknown): string | null {
  for (const e of [err, (err as { cause?: unknown })?.cause]) {
    const pg = e as { code?: string; constraint_name?: string } | undefined;
    if (pg?.code === '23505') return pg.constraint_name ?? '';
  }
  return null;
}
