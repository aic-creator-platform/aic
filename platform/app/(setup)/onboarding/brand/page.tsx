import type { Metadata } from 'next';
import { AmazonProfileFields, type ProfileOption } from '@/components/partials/AmazonProfileFields';
import { BrandCrop } from '@/components/partials/BrandCrop';
import { Icon } from '@/components/ui/Icon';
import { PasswordInput } from '@/components/ui/PasswordInput';
import { ConnectStep, StepForm, StepItem, StepSr, StepView, Steps } from '@/components/ui/Steps';
import { connectAmazonAds, createBrandAccount, saveAdvertiserProfile } from '@/lib/actions/forms';
import { getAmazonConnection } from '@/lib/data/brand';
import { getBrandOnboarding, getBrandOnboardingForViewer } from '@/lib/data/invites';
import { listProfilesFor } from '@/lib/server/amazon/connect';
import { activeBrandId, getViewer } from '@/lib/server/viewer';
import { ROUTES } from '@/lib/routes';

/* The invite email's link carries ?t=<token>. Without a valid one the page says the link has expired. The account
   step sends the token back (hidden field), creates the account and signs the person in; the page then carries on
   from their session (connecting Amazon Ads leaves the site and comes back here signed in). */
export const metadata: Metadata = {
  title: 'Set up your brand: AIC Creator Platform',
  description:
    "Set a password, connect your brand's Amazon Ads account, and choose its advertiser profile and marketplace.",
  robots: { index: false },
};

const STEPS: [string, string][] = [
  ['account', 'Account'],
  ['connect', 'Connect Amazon Ads'],
  ['profile', 'Choose profile and marketplace'],
];

export default async function Page({ searchParams }: { searchParams: Promise<{ t?: string }> }) {
  const inv = (await getBrandOnboarding((await searchParams).t)) ?? (await getBrandOnboardingForViewer());
  if (!inv) return <ExpiredLink />;
  const profiles = await profileChoices();
  return (
    <main className="o-appMain -bare" id="main" tabIndex={-1}>
      <Steps
        initial="account"
        order={STEPS.map(([k]) => k)}
        fromUrl={[
          { param: 'step', value: '2', step: 'connect' },
          { param: 'amazon', value: 'choose-profile', step: 'profile' },
          { param: 'amazon', value: 'connected', step: 'connected' },
          ...['no-profile', 'denied', 'expired', 'failed', 'error', 'busy'].map((value) => ({
            param: 'amazon',
            value,
            step: 'connect',
          })),
        ]}
      >
        <div className="t-onboard">
          <div className="o-onboard -withSide">
            {/* checklist rail (Worth's inverse card; a progress row at 390) */}
            <aside className="m-checklist o-onboard__rail" aria-labelledby="ob-title">
              <p className="m-checklist__title" id="ob-title">
                {'Set up ' + inv.brand}
              </p>
              <ol className="m-checklist__list" data-steps="">
                {STEPS.map(([step, label], i) => (
                  <StepItem key={step} step={step} className="m-checklist__item" startNow={i === 0}>
                    <span className="m-checklist__tile">
                      <Icon name="i-check" />
                    </span>
                    <span>
                      {label}
                      <StepSr start={i === 0 ? ', Current step' : ', Not started'} />
                    </span>
                  </StepItem>
                ))}
              </ol>
            </aside>
            <div className="o-onboard__col">
              <StepView as="section" step="account" aria-labelledby="h-account">
                <h1 className="o-auth__title" id="h-account" tabIndex={-1}>
                  {'Join ' + inv.brand + ' on AIC'}
                </h1>
                <p className="o-auth__lead">
                  {'The AIC team invited you to see ' +
                    inv.brand +
                    "'s creator sales. Set a password, then connect your brand's Amazon Ads account."}
                </p>
                <StepForm className="o-auth__fields" next="connect" action={createBrandAccount}>
                  {inv.token && <input type="hidden" name="t" value={inv.token} />}
                  <div className="a-field">
                    <label className="a-field__label" htmlFor="ba-name">
                      Your name
                    </label>
                    <input
                      className="a-input"
                      id="ba-name"
                      name="name"
                      type="text"
                      autoComplete="name"
                      defaultValue={inv.name}
                    />
                  </div>
                  <div className="a-field">
                    <label className="a-field__label" htmlFor="ba-email">
                      Email
                    </label>
                    <input
                      className="a-input"
                      id="ba-email"
                      name="email"
                      type="email"
                      defaultValue={inv.email}
                      autoComplete="username"
                      readOnly
                    />
                  </div>
                  <div className="a-field">
                    <label className="a-field__label" htmlFor="ba-pw">
                      Password
                    </label>
                    <PasswordInput id="ba-pw" name="password" autoComplete="new-password" />
                  </div>
                  <button className="a-button -primary -block" type="submit">
                    Create account
                  </button>
                </StepForm>
              </StepView>
              <StepView as="section" step="connect" aria-labelledby="h-connect">
                <h2 className="o-auth__title" id="h-connect" tabIndex={-1}>
                  Connect your Amazon Ads account
                </h2>
                <p className="o-auth__lead">
                  AIC uses Amazon Attribution to create a tracking link for each creator and placement, and to sync
                  clicks, detail page views, add-to-carts, purchases, units sold and sales. You&apos;ll sign in with
                  Amazon and approve access there.
                </p>
                <div className="m-banner">
                  <Icon name="i-info" />
                  <p className="m-banner__text">
                    Amazon Attribution is only available to sellers enrolled in Brand Registry and to vendors, in
                    supported marketplaces, so each brand must qualify.
                  </p>
                </div>
                <ConnectStep
                  next="profile"
                  action={connectAmazonAds}
                  fields={{ return_to: 'onboarding' }}
                  laterHref={ROUTES.brand}
                />
              </StepView>
              <StepView as="section" step="profile" aria-labelledby="h-profile">
                <h2 className="o-auth__title" id="h-profile" tabIndex={-1}>
                  Choose your profile and marketplace
                </h2>
                <p className="o-auth__lead">
                  {'Pick the Amazon Ads profile that runs ' +
                    inv.brand +
                    ', and the marketplace where its products sell.'}
                </p>
                <StepForm className="o-auth__fields" next="connected" action={saveAdvertiserProfile}>
                  {profiles.length > 0 ? (
                    <AmazonProfileFields profiles={profiles} idPrefix="bp" />
                  ) : (
                    <div className="a-field">
                      <label className="a-field__label" htmlFor="bp-prof">
                        Advertiser profile
                      </label>
                      <span className="a-select -field">
                        <select id="bp-prof" name="advertiser_profile">
                          {inv.profiles.map((o) => (
                            <option key={o}>{o}</option>
                          ))}
                        </select>
                        <Icon name="i-chev" />
                      </span>
                    </div>
                  )}
                  <div className="a-field">
                    <label className="a-field__label" htmlFor="bp-mkt">
                      Marketplace
                    </label>
                    <span className="a-select -field">
                      <select id="bp-mkt" name="marketplace">
                        {inv.marketplaces.map((o) => (
                          <option key={o}>{o}</option>
                        ))}
                      </select>
                      <Icon name="i-chev" />
                    </span>
                  </div>
                  <button className="a-button -primary -block" type="submit">
                    Finish setup
                  </button>
                </StepForm>
              </StepView>
              <StepView as="section" step="connected" aria-labelledby="h-done">
                <span className="a-status -final">Connected</span>
                <h2 className="o-auth__title" id="h-done" tabIndex={-1}>
                  {inv.brand + ' is connected'}
                </h2>
                <p className="o-auth__lead">
                  Sales show on your overview as Amazon reports them. Attribution data uses a 14 day window, so sales
                  figures keep updating for two weeks after each click.
                </p>
                <a className="a-button -primary" href={ROUTES.brand}>
                  Go to your overview
                  <Icon name="i-arrow" className="a-svg a-button__arrow" />
                </a>
              </StepView>
            </div>
            {/* the brand overview crop (checkpoint 3 a7: the For brands card, so the 1440 page is not 60% blank) */}
            <div className="o-onboard__side" aria-hidden="true">
              <BrandCrop cap="Your overview, once Amazon Ads is connected" capclass="-sentence" />
            </div>
          </div>
        </div>
      </Steps>
    </main>
  );
}

/** a signed-in brand user's Amazon Ads profiles (and advertisers), by id, while their brand still needs one
    chosen; empty otherwise */
async function profileChoices(): Promise<ProfileOption[]> {
  const v = await getViewer();
  if (!v || v.role !== 'brand') return [];
  const brandId = await activeBrandId(v);
  if (!brandId) return [];
  try {
    if (!(await getAmazonConnection(brandId)).needsProfile) return [];
    return (await listProfilesFor(v, brandId)).map((p) => ({
      id: p.profileId,
      name: p.name,
      countryCode: p.countryCode,
      advertisers: p.advertisers,
    }));
  } catch {
    return [];
  }
}

function ExpiredLink() {
  return (
    <main className="o-appMain -bare" id="main" tabIndex={-1}>
      <div className="t-auth u-onNavy">
        <div className="o-auth">
          <div className="o-auth__form u-onLight">
            <h1 className="o-auth__title">This link has expired</h1>
            <p className="o-auth__lead">
              It may have been used already, or it&apos;s more than 7 days old. Ask whoever invited you for a new one,
              or sign in if you already have an account.
            </p>
            <a className="a-button -primary -block" href={ROUTES.signIn}>
              Sign in
            </a>
          </div>
        </div>
      </div>
    </main>
  );
}
