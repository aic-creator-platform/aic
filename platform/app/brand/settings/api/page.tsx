import type { Metadata } from 'next';
import { ApiDocs } from '@/components/partials/ApiDocs';
import { Icon } from '@/components/ui/Icon';
import { ROUTES } from '@/lib/routes';
import { env } from '@/lib/server/env';
import { pageBrand } from '../../_components/pageBrand';

export const metadata: Metadata = {
  title: 'API: AIC Creator Platform',
  description: "How to read your brand's campaigns, creators, links and Amazon figures with an API key.",
  robots: { index: false },
};

/* How to use the brand API, linked from Settings, API keys. Guarded like the rest of the brand area. */
export default async function Page() {
  await pageBrand(ROUTES.brandApiDocs);
  return (
    <main className="o-appMain" id="main" tabIndex={-1}>
      <div className="t-app t-brandApiDocs">
        <div className="o-appCol">
          <a className="o-pageHead__back" href={ROUTES.brandSettings}>
            <Icon name="i-back" />
            Settings
          </a>
          <div className="o-pageHead">
            <h1 className="u-title">API</h1>
          </div>
          <p className="o-settings__body -first">
            Read your brand&apos;s campaigns, creators, tracking links and daily Amazon figures from your own systems.
          </p>
          <ApiDocs baseUrl={env().APP_URL} keysHref={ROUTES.brandSettings} events={false} />
        </div>
      </div>
    </main>
  );
}
