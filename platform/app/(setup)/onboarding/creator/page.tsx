import type { Metadata } from 'next';
import { SocialConnections } from '@/components/partials/SocialConnections';
import { CheckedInput, FieldError } from '@/components/ui/Form';
import { Icon } from '@/components/ui/Icon';
import { StepForm, StepItem, StepSr, StepView, Steps } from '@/components/ui/Steps';
import { createCreatorAccount, saveCreatorAccounts, saveCreatorPayout } from '@/lib/actions/forms';
import { getCampaignInvite } from '@/lib/data';
import { ROUTES } from '@/lib/routes';
import type { PlacementKind } from '@/lib/types';
import { PickedLinkRow } from './_components/PickedLinkRow';

/* the static front end showed one stand-in invite; stage 13 reads the invite token from the URL */
const INVITE = 'spring-reset';
const LINK_ORDER: PlacementKind[] = ['manychat', 'link-in-bio', 'facebook-bio-button'];

export const metadata: Metadata = {
  title: 'Get your links: AIC Creator Platform',
  description: 'Create your account, add your profile, choose your placements and get a tracking link for each one.',
  robots: { index: false },
};

const STEPS: [string, string][] = [
  ['account', 'Account'],
  ['profile', 'Profile'],
  ['placements', 'Placements'],
  ['links', 'Links'],
];
const ACCOUNT_RULES = { email: { error: 'Enter an email we can reply to.' } };
const PLACE_RULES = { placements: { error: 'Choose at least one.', group: true } };

const PLACES: [PlacementKind, string, string, string][] = [
  ['manychat', 'i-chat', 'ManyChat', 'Links that ManyChat sends in your DMs.'],
  ['facebook-bio-button', 'i-tap', 'Facebook bio button', 'The button on your Facebook profile or page.'],
  ['link-in-bio', 'i-bio', 'Link-in-bio', 'The link page in your bio.'],
];

export default async function Page() {
  const inv = await getCampaignInvite(INVITE);
  return (
    <main className="o-appMain -bare" id="main" tabIndex={-1}>
      <Steps initial="account" order={STEPS.map(([k]) => k)}>
        <div className="t-onboard -creator">
          <div className="o-onboard -phone">
            <ol className="m-progress" aria-label="Progress" data-steps="">
              {STEPS.map(([step, label], i) => (
                <StepItem key={step} step={step} className="m-progress__step" startNow={i === 0}>
                  <span>{label}</span>
                  <StepSr start={i === 0 ? ', Current step' : ', Not started'} />
                </StepItem>
              ))}
            </ol>
            <div className="o-onboard__col">
              <StepView as="section" step="account" aria-labelledby="c-account">
                <h1 className="o-auth__title" id="c-account" tabIndex={-1}>
                  Create your account
                </h1>
                <p className="o-auth__lead">{"You're joining " + inv.campaign + ' for ' + inv.brand + '.'}</p>
                <StepForm className="o-auth__fields" next="profile" rules={ACCOUNT_RULES} action={createCreatorAccount}>
                  <div className="a-field">
                    <label className="a-field__label" htmlFor="ca-name">
                      Full name
                    </label>
                    <input className="a-input" id="ca-name" name="full_name" type="text" autoComplete="name" />
                  </div>
                  <div className="a-field">
                    <label className="a-field__label" htmlFor="ca-email">
                      Email
                    </label>
                    <CheckedInput
                      className="a-input"
                      id="ca-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      aria-describedby="ca-email-err"
                    />
                    <FieldError name="email" id="ca-email-err" />
                  </div>
                  <div className="a-field">
                    <label className="a-field__label" htmlFor="ca-pw">
                      Password
                    </label>
                    <input className="a-input" id="ca-pw" name="password" type="password" autoComplete="new-password" />
                  </div>
                  <div className="o-onboard__pin">
                    <button className="a-button -primary -block" type="submit">
                      Continue
                    </button>
                  </div>
                </StepForm>
                <p className="o-auth__more">
                  <a className="a-link" href="/sign-in">
                    Already have an account? Sign in
                  </a>
                </p>
              </StepView>
              <StepView as="section" step="profile" aria-labelledby="c-profile">
                <h2 className="o-auth__title" id="c-profile" tabIndex={-1}>
                  Your profile
                </h2>
                <p className="o-auth__lead">
                  Connect the accounts you post from. Your followers then update on their own.
                </p>
                <StepForm className="o-auth__fields" next="placements" action={saveCreatorAccounts}>
                  <div className="a-field">
                    <label className="a-field__label" htmlFor="cp-name">
                      Display name
                    </label>
                    <input className="a-input" id="cp-name" name="display_name" type="text" />
                  </div>
                  <div className="a-field">
                    <p className="a-field__label">Your accounts</p>
                    <SocialConnections
                      connections={[
                        { platform: 'Instagram', status: 'not-connected' },
                        { platform: 'Facebook', status: 'not-connected' },
                      ]}
                    />
                  </div>
                  <div className="a-field">
                    <label className="a-field__label" htmlFor="cp-pay">
                      Payout email
                    </label>
                    <input
                      className="a-input"
                      id="cp-pay"
                      name="payout_email"
                      type="email"
                      aria-describedby="cp-pay-help"
                    />
                    <p className="a-field__help" id="cp-pay-help">
                      The email AIC uses for your payouts.
                    </p>
                  </div>
                  <div className="o-onboard__pin">
                    <button className="a-button -primary -block" type="submit">
                      Continue
                    </button>
                  </div>
                </StepForm>
              </StepView>
              <StepView as="section" step="placements" aria-labelledby="c-place">
                <h2 className="o-auth__title" id="c-place" tabIndex={-1}>
                  Where will you share your links?
                </h2>
                <p className="o-auth__lead">
                  Pick every placement you use. You get a separate link for each one, and each can have its own
                  commission rate.
                </p>
                <StepForm className="o-auth__fields" next="links" rules={PLACE_RULES} action={saveCreatorPayout} picks>
                  <fieldset className="a-field" aria-describedby="c-place-err">
                    <legend className="sr-only">Where will you share your links?</legend>
                    <div className="m-placeTiles">
                      {PLACES.map(([value, icon, name, desc]) => (
                        <label key={value} className="m-placeTile">
                          <span className="a-iconTile">
                            <Icon name={icon} />
                          </span>
                          <span>
                            <span className="m-placeTile__name">{name}</span>
                            <span className="m-placeTile__desc">{desc}</span>
                            <span className="m-placeTile__rate">{inv.rates[value] + '%'}</span>
                          </span>
                          <input type="checkbox" name="placements" value={value} defaultChecked />
                        </label>
                      ))}
                    </div>
                    <FieldError name="placements" id="c-place-err" />
                  </fieldset>
                  <div className="o-onboard__pin">
                    <button className="a-button -primary -block" type="submit">
                      Get my links
                    </button>
                  </div>
                </StepForm>
              </StepView>
              <StepView as="section" step="links" aria-labelledby="c-links">
                <h2 className="o-auth__title" id="c-links" tabIndex={-1}>
                  Your links are ready
                </h2>
                <p className="o-auth__lead">
                  Copy each link into the placement it&apos;s named for, so every sale is counted in the right place.
                </p>
                <ul className="m-linkSheet__list -page -card">
                  {LINK_ORDER.map((k) => (
                    <PickedLinkRow key={k} placement={k} url={inv.links[k]} />
                  ))}
                </ul>
                <div className="o-onboard__pin">
                  <a className="a-button -primary -block" href={ROUTES.creator}>
                    Go to your dashboard
                  </a>
                </div>
              </StepView>
            </div>
          </div>
        </div>
      </Steps>
    </main>
  );
}
