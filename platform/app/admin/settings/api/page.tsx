import type { Metadata } from 'next';
import { ApiDocs } from '@/components/partials/ApiDocs';
import { Icon } from '@/components/ui/Icon';
import { ROUTES } from '@/lib/routes';
import { env } from '@/lib/server/env';
import { requireArea } from '@/lib/server/viewer';

export const metadata: Metadata = {
  title: 'API: AIC Creator Platform',
  description: 'How brands use their API keys, and the subscription events AIC sends to your billing system.',
  robots: { index: false },
};

/* How to use the brand API and the subscription hook's events, linked from Settings (API keys, Subscriptions). */
export default async function Page() {
  await requireArea('admin', ROUTES.adminApiDocs);
  return (
    <main className="o-appMain" id="main" tabIndex={-1}>
      <div className="t-app t-adminApiDocs">
        <div className="o-appCol">
          <a className="o-pageHead__back" href={ROUTES.adminSettings}>
            <Icon name="i-back" />
            Settings
          </a>
          <div className="o-pageHead">
            <h1 className="u-title">API</h1>
          </div>
          <p className="o-settings__body -first">
            How brands read their campaigns, creators, tracking links and Amazon figures with an API key, and the events
            AIC sends to your billing system.
          </p>
          <ApiDocs baseUrl={env().APP_URL} keysHref={ROUTES.adminSettings} events />
        </div>
      </div>
    </main>
  );
}
