/* AIC Creator Platform: which Amazon the server talks to. AMAZON_MODE=live uses the real Login with Amazon and
   Amazon Ads API with AIC's app credentials; mock (the default until AIC's API access is approved) answers the same
   calls from fixtures built from our own database. Tests pass their own client to each function instead. */
import 'server-only';
import { env } from '../env';
import { liveClient, type AmazonClient } from './client';
import { mockClient } from './mock';

let live: AmazonClient | undefined;

export function amazonClient(): AmazonClient {
  const e = env();
  if (e.AMAZON_MODE !== 'live') return mockClient();
  live ??= liveClient({ clientId: e.AMAZON_CLIENT_ID ?? '', clientSecret: e.AMAZON_CLIENT_SECRET ?? '' });
  return live;
}

/** the exact return URL registered in AIC's Login with Amazon security profile */
export function callbackUrl(): string {
  return env().APP_URL + '/api/amazon/callback';
}
