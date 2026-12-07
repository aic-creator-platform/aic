/* AIC Creator Platform: passing lists to Postgres as one parameter each. Drizzle's sql`` turns a JS array into one
   parameter per item, which runs out at 65,535 and makes long statements; these send a single text value instead. */
import 'server-only';
import { sql, type SQL } from 'drizzle-orm';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

export const isUuid = (v: unknown): v is string => typeof v === 'string' && UUID.test(v);

/** ids as a uuid[] parameter; every id must already be a lower-case uuid */
export function uuidArray(ids: readonly string[]): SQL {
  for (const id of ids) if (!isUuid(id)) throw new TypeError('not a uuid');
  return sql`${'{' + ids.join(',') + '}'}::uuid[]`;
}

/** rows as a jsonb parameter, for jsonb_to_recordset() */
export function jsonRows(rows: readonly object[]): SQL {
  return sql`${JSON.stringify(rows)}::jsonb`;
}
