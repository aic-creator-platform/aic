/* AIC Creator Platform: which Meta the server talks to.
   - live: AIC's Meta app (META_APP_ID, META_APP_SECRET, and for Instagram login INSTAGRAM_APP_ID and
     INSTAGRAM_APP_SECRET).
   - mock: fixtures (mock.ts), the default on this machine and in tests; off this machine only with
     META_ALLOW_MOCK=true (env.ts refuses it otherwise).
   - off: a hosted site with no META_MODE yet. Nothing is offered or synced; accounts already read stay as they are. */
import 'server-only';
import { env } from '../env';
import { liveClient, type LoginKind, type MetaClient } from './client';
import { mockClient, type MockCreator } from './mock';

export type MetaMode = 'mock' | 'live' | 'off';

export function metaMode(): MetaMode {
  const e = env();
  if (e.META_MODE) return e.META_MODE;
  const local = /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/.test(e.APP_URL);
  return local || e.NODE_ENV !== 'production' ? 'mock' : 'off';
}

let live: MetaClient | undefined;

/** the client for one creator's calls (the mock answers as that creator); null when Meta is off */
export function metaClient(creator: MockCreator): MetaClient | null {
  const mode = metaMode();
  if (mode === 'off') return null;
  if (mode === 'mock') return mockClient(creator, { appUrl: env().APP_URL });
  const e = env();
  live ??= liveClient({
    appId: e.META_APP_ID ?? '',
    appSecret: e.META_APP_SECRET ?? '',
    instagramAppId: e.INSTAGRAM_APP_ID,
    instagramAppSecret: e.INSTAGRAM_APP_SECRET,
  });
  return live;
}

/** the ways in that work right now, for the Connect dialog */
export function waysIn(): LoginKind[] {
  const mode = metaMode();
  if (mode === 'off') return [];
  if (mode === 'mock') return ['instagram', 'facebook'];
  return env().INSTAGRAM_APP_ID && env().INSTAGRAM_APP_SECRET ? ['instagram', 'facebook'] : ['facebook'];
}

/** the exact redirect URI registered in the Meta app (Facebook Login and Instagram login both use it) */
export function callbackUrl(): string {
  return env().APP_URL + '/api/meta/callback';
}

/** the app secrets that may have signed a deletion or deauthorize request, each with the logins it may touch */
export function signingSecrets(): { secret: string; kind: 'instagram' | 'facebook' }[] {
  const e = env();
  return [
    ...(e.META_APP_SECRET ? [{ secret: e.META_APP_SECRET, kind: 'facebook' as const }] : []),
    ...(e.INSTAGRAM_APP_SECRET ? [{ secret: e.INSTAGRAM_APP_SECRET, kind: 'instagram' as const }] : []),
  ];
}
