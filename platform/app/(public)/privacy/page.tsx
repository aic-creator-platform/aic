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
          <h2>Instagram and Facebook</h2>
          <p>
            Creators can connect Instagram or Facebook so their brands see how their videos perform. You sign in on
            Instagram or Facebook itself; AIC never sees your password. Through that login AIC reads your professional
            Instagram account and the Facebook Pages you choose: the account name, follower count, and your posts with
            their captions, thumbnails, views, reach, likes, comments, shares, saves and watch time. AIC only reads. It
            never posts, replies, sends messages or changes anything on your accounts, and it doesn&apos;t sell this
            data or use it for advertising. The access keys Instagram and Facebook give AIC are stored encrypted.
          </p>
          <h2 id="delete">Deleting your Instagram and Facebook data</h2>
          <p>
            Disconnect an account on the Accounts page and AIC stops reading it at once. To have AIC delete everything
            it read through your Instagram or Facebook login, remove AIC in your Instagram or Facebook settings (Apps
            and websites) and choose to delete its data: Meta passes the request to AIC, the data is deleted, and you
            get a confirmation code you can check on our{' '}
            <a className="a-link" href="/data-deletion">
              deletion status page
            </a>
            . You can also ask the AIC team directly through the form below.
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
