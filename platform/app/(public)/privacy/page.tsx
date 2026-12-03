import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Privacy: AIC Creator Platform',
  description: 'What AIC Creator Platform collects, who can see it, and why.',
  openGraph: {
    type: 'website',
    siteName: 'AIC Creator Platform',
    locale: 'en_US',
    title: 'Privacy: AIC Creator Platform',
    description: 'What AIC Creator Platform collects, who can see it, and why.',
  },
};

export default function Page() {
  return (
    <main id="main" tabIndex={-1}>
      <div className="t-public u-onNavy">
        {/* CLIENT COPY REQUIRED: the client's own privacy policy replaces this stand-in before go-live (ruling 1) */}
        <article className="u-container o-legal u-onLight">
          <h1 className="o-legal__title">Privacy</h1>
          <h2>What we collect</h2>
          <p>
            Account details: your name, email and password. For creators: social accounts and follower counts, the
            placements you use, and a payout email. For brands: the Amazon Ads connection and the attribution data it
            reports, which is clicks, detail page views, add-to-carts, purchases, units sold and sales.
          </p>
          <h2>Who sees it</h2>
          <p>
            Each brand&apos;s data is kept apart from every other brand&apos;s. Brand users see only their own brand.
            Creators see only their own links and earnings. AIC admins see what they need to run campaigns and
            statements.
          </p>
          <h2>Notifications</h2>
          <p>
            New creator applications and onboarding steps can post to a Discord channel chosen by the AIC team. Brand
            teams can get weekly and monthly email reports.
          </p>
          <h2>Questions</h2>
          <p>
            {'Contact the AIC team through the '}
            <a className="a-link" href="/request-access">
              request access form
            </a>
            .
          </p>
        </article>
      </div>
    </main>
  );
}
