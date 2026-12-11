/* AIC Creator Platform: the brand REST API's front door (read-only, server to server). Every /api/v1 route runs
   through apiGet(), which:
   - limits requests per client IP (600 a minute, where the host gives a trusted IP) before touching the key;
   - reads `Authorization: Bearer aic_live_...` and finds the key's brand (lib/server/api-keys.ts; only the hash is
     stored, and the key's last use is recorded); a revoked or unknown key is 401, an archived brand's key 403;
   - limits each key to 120 requests a minute (429 with Retry-After);
   - answers JSON with Cache-Control: no-store and no CORS headers (browsers on other sites get nothing);
   - turns every failure into { "error": { "code", "message" } } with a stable code and no internal detail.
   Brands read the contract in Settings > API keys (components/partials/ApiDocs.tsx). */
import 'server-only';
import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { brands } from '@/db/schema';
import { safeErrorMessage } from '@/lib/server/action';
import { brandForKey } from '@/lib/server/api-keys';
import { db } from '@/lib/server/db';
import { limit, limitByIp } from '@/lib/server/limits';
import { ActionError } from '@/lib/server/viewer';

export const KEY_LIMIT_PER_MINUTE = 120;
export const IP_LIMIT_PER_MINUTE = 600;

export type ErrorCode = 'invalid_request' | 'unauthorized' | 'forbidden' | 'rate_limited' | 'internal_error';

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: ErrorCode,
    message: string,
  ) {
    super(message);
  }
}

const HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
};

export function json(status: number, body: unknown, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), { status, headers: { ...HEADERS, ...headers } });
}

export function apiError(
  status: number,
  code: ErrorCode,
  message: string,
  headers: Record<string, string> = {},
): Response {
  return json(status, { error: { code, message } }, headers);
}

export interface ApiContext {
  brandId: string;
  keyId: string;
  query: Record<string, string>;
}

/** a route's GET handler: authenticate, limit, run, answer */
export function apiGet(name: string, fn: (ctx: ApiContext) => Promise<unknown>) {
  return async function GET(request: Request): Promise<Response> {
    try {
      await limitByIp('api:v1', IP_LIMIT_PER_MINUTE, 60);
      const auth = request.headers.get('authorization') ?? '';
      const m = /^Bearer[ ]+(\S+)$/i.exec(auth.trim());
      if (!m)
        return apiError(401, 'unauthorized', 'Send your API key in the Authorization header: Bearer aic_live_...', {
          'WWW-Authenticate': 'Bearer',
        });
      const key = await brandForKey(m[1]);
      if (!key)
        return apiError(401, 'unauthorized', 'That API key is not valid, or it has been revoked.', {
          'WWW-Authenticate': 'Bearer error="invalid_token"',
        });
      await limit('api:v1:key:' + key.keyId, KEY_LIMIT_PER_MINUTE, 60);
      const [brand] = await db()
        .select({ archivedAt: brands.archivedAt })
        .from(brands)
        .where(eq(brands.id, key.brandId))
        .limit(1);
      if (!brand || brand.archivedAt) return apiError(403, 'forbidden', 'This brand is archived, so its API is off.');
      const query = Object.fromEntries(new URL(request.url).searchParams);
      return json(200, await fn({ brandId: key.brandId, keyId: key.keyId, query }));
    } catch (err) {
      if (err instanceof ApiError) return apiError(err.status, err.code, err.message);
      if (err instanceof ActionError && err.code === 'rate-limited')
        return apiError(429, 'rate_limited', 'Too many requests. Wait a minute and try again.', {
          'Retry-After': '60',
        });
      console.error(`[api] ${name} failed: ${safeErrorMessage(err)}`);
      return apiError(500, 'internal_error', 'Something went wrong on our side. Try again in a moment.');
    }
  };
}

/** check the query against a schema; the first problem becomes a 400 naming the parameter */
export function parseQuery<S extends z.ZodType>(schema: S, query: Record<string, string>): z.infer<S> {
  const r = schema.safeParse(query);
  if (r.success) return r.data;
  const issue = r.error.issues[0];
  const param = issue?.path.join('.') || 'query';
  throw new ApiError(400, 'invalid_request', param + ': ' + (issue?.message ?? 'is not valid'));
}

/* ---- paging: ?limit=50&cursor=<nextCursor from the last page> ---- */

export const pageParams = {
  limit: z.coerce
    .number({ error: 'must be a whole number from 1 to 200' })
    .int('must be a whole number from 1 to 200')
    .min(1, 'must be a whole number from 1 to 200')
    .max(200, 'must be a whole number from 1 to 200')
    .default(50),
  cursor: z.string().max(300, 'is not a cursor this API gave out').optional(),
};

/** an opaque cursor: the last row's sort values, base64url JSON */
export function encodeCursor(values: string[]): string {
  return Buffer.from(JSON.stringify(values)).toString('base64url');
}

export function decodeCursor(cursor: string | undefined, length: number): string[] | null {
  if (!cursor) return null;
  try {
    const v = JSON.parse(Buffer.from(cursor, 'base64url').toString('utf8'));
    if (Array.isArray(v) && v.length === length && v.every((x) => typeof x === 'string' && x.length <= 100)) return v;
  } catch {
    // falls through to the error below
  }
  throw new ApiError(400, 'invalid_request', 'cursor: is not a cursor this API gave out');
}

export const uuidParam = z.uuid('must be an id from this API');
