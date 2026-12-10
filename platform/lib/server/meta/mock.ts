/* AIC Creator Platform: a stand-in Meta for local work and staging until AIC's Meta app is set up (META_MODE=mock).
   It answers the same calls as the live client (client.ts) from fixtures.ts, for the creator who is connecting, so
   Accounts, Media and the sync run end to end without Meta. Consent skips Meta's page and comes straight back to our
   callback with a mock code. */
import 'server-only';
import { MetaError, SCOPES, type MetaClient, type MetaMedia } from './client';
import { mockAccountsFor, mockPosts } from './fixtures';

export interface MockCreator {
  slug: string;
  name: string;
  handle: string | null;
  /** the creator's campaigns, so captions mention them as the seeded posts do */
  campaigns?: { name: string; brand: string }[];
}

const today = () => new Date().toISOString().slice(0, 10);

export function mockClient(creator: MockCreator, opts: { appUrl: string; days?: number } = { appUrl: '' }): MetaClient {
  const accounts = mockAccountsFor(creator);
  const days = opts.days ?? 60;
  const tokenFor = (kind: string) => 'mock-' + kind + '-' + creator.slug;
  const postsOf = (platform: 'instagram' | 'facebook', externalId: string, handle: string) =>
    mockPosts({ platform, externalId, handle, today: today(), days, campaigns: creator.campaigns });

  const findPost = (id: string) => {
    for (const [platform, acc] of [
      ['instagram', accounts.instagram] as const,
      ...(accounts.facebookPage ? [['facebook', accounts.facebookPage] as const] : []),
    ]) {
      const handle = 'username' in acc ? acc.username : acc.name;
      const p = postsOf(platform, acc.externalId, handle).find((x) => x.externalId === id);
      if (p) return p;
    }
    return null;
  };

  return {
    authorizeUrl(kind, state) {
      const u = new URL(opts.appUrl + '/api/meta/callback');
      u.searchParams.set('code', 'mock' + kind + 'code');
      u.searchParams.set('state', state);
      return u.toString();
    },
    async exchangeCode(kind, code) {
      if (!code.startsWith('mock')) throw new MetaError('auth', 400, 190);
      return {
        token: tokenFor(kind),
        expiresAt: new Date(Date.now() + 60 * 86_400_000),
        userId: kind === 'instagram' ? accounts.instagram.externalId : 'fb' + accounts.instagram.externalId,
        scopes: SCOPES[kind],
      };
    },
    async refreshInstagramToken() {
      return { token: tokenFor('instagram'), expiresAt: new Date(Date.now() + 60 * 86_400_000) };
    },
    async loginName(kind) {
      return kind === 'instagram' ? '@' + accounts.instagram.username : creator.name;
    },
    async instagramSelf() {
      return { ...accounts.instagram };
    },
    async facebookPages() {
      const page = accounts.facebookPage;
      // a Facebook login without a Page of its own still reaches the Instagram account linked to the creator's Page
      return [
        {
          externalId: page?.externalId ?? 'p' + accounts.instagram.externalId,
          name: page?.name ?? creator.name,
          followers: page?.followers ?? 0,
          pageToken: 'mock-page-' + creator.slug,
          instagram: { ...accounts.instagram },
        },
      ];
    },
    async followers(c, kind) {
      if (kind === 'instagram') return accounts.instagram.followers;
      return accounts.facebookPage?.followers ?? 0;
    },
    async media(c, kind, since) {
      const handle = kind === 'instagram' ? accounts.instagram.username : (accounts.facebookPage?.name ?? creator.name);
      const platform = kind === 'instagram' ? 'instagram' : 'facebook';
      return postsOf(platform, c.id, handle)
        .filter((p) => new Date(p.postedAt) >= since)
        .map((p): MetaMedia => ({
          externalId: p.externalId,
          mediaType: p.mediaType,
          caption: p.caption,
          permalink: p.permalink,
          // a key in the site's image manifest: the Media screens show it like a real thumbnail
          thumbnailUrl: p.thumbnail,
          postedAt: p.postedAt,
          lengthSec: p.lengthSec,
        }));
    },
    async insights(_c, _kind, m) {
      const p = findPost(m.externalId);
      const last = p?.daily[p.daily.length - 1];
      return {
        views: last?.views ?? 0,
        reach: last?.reach ?? 0,
        likes: last?.likes ?? 0,
        comments: last?.comments ?? 0,
        shares: last?.shares ?? 0,
        saves: last?.saves ?? 0,
        avgWatchMs: last?.avgWatchMs ?? null,
      };
    },
  };
}
