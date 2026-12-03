import type { Metadata } from 'next';
import { AuthCreatorCard } from '@/components/partials/AuthCreatorCard';
import { SocialAccounts } from '@/components/partials/SocialAccounts';
import { CheckedInput, FieldError } from '@/components/ui/Form';
import { Icon } from '@/components/ui/Icon';
import { StepForm, StepItem, StepSr, StepView, Steps } from '@/components/ui/Steps';
import { applyAsCreator } from '@/lib/actions/forms';

const DESCRIPTION =
  'Tell AIC where you post and how you send people to Amazon. Approved creators can join brand campaigns and get a tracking link for each placement.';

export const metadata: Metadata = {
  title: 'Apply as a creator: AIC Creator Platform',
  description: DESCRIPTION,
  openGraph: {
    type: 'website',
    siteName: 'AIC Creator Platform',
    locale: 'en_US',
    title: 'Apply as a creator: AIC Creator Platform',
    description: DESCRIPTION,
  },
};

const RULES = {
  full_name: { error: 'Enter your name.' },
  email: { error: 'Enter an email we can reply to.' },
  placements: { error: 'Choose at least one.', group: true },
};

const PLACES: [string, string, string, string][] = [
  ['manychat', 'i-chat', 'ManyChat', 'Links that ManyChat sends in your DMs.'],
  ['facebook-bio-button', 'i-tap', 'Facebook bio button', 'The button on your Facebook profile or page.'],
  ['link-in-bio', 'i-bio', 'Link-in-bio', 'The link page in your bio.'],
];

const CHECKLIST: [string, string][] = [
  ['form', 'Received'],
  ['received', 'Under review'],
  ['approved', 'Approved'],
];

export default function Page() {
  return (
    <main id="main" tabIndex={-1}>
      <div className="t-public u-onNavy">
        <div className="u-container o-formPage">
          <div className="o-formPage__form">
            <Steps initial="form" order={CHECKLIST.map(([k]) => k)}>
              <StepView step="form">
                <h1 className="o-formPage__title">Apply as a creator</h1>
                <p className="u-lead o-formPage__lead">
                  Tell us where you post and how you send people to Amazon. The AIC team reviews every application. Once
                  you&apos;re approved, you can be invited to brand campaigns and get a tracking link for each placement
                  you use.
                </p>
                <StepForm
                  className="o-formPage__fields u-onLight"
                  next="received"
                  rules={RULES}
                  action={applyAsCreator}
                >
                  <div className="m-fieldRow">
                    <div className="a-field">
                      <label className="a-field__label" htmlFor="ap-name">
                        Full name
                      </label>
                      <CheckedInput
                        className="a-input"
                        id="ap-name"
                        name="full_name"
                        type="text"
                        autoComplete="name"
                        aria-describedby="ap-name-err"
                      />
                      <FieldError name="full_name" id="ap-name-err" />
                    </div>
                    <div className="a-field">
                      <label className="a-field__label" htmlFor="ap-email">
                        Email
                      </label>
                      <CheckedInput
                        className="a-input"
                        id="ap-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        aria-describedby="ap-email-err"
                      />
                      <FieldError name="email" id="ap-email-err" />
                    </div>
                  </div>
                  <fieldset className="a-field">
                    <legend className="a-field__label">Your social accounts</legend>
                    <p className="a-field__help">Add each account you post from.</p>
                    <SocialAccounts />
                  </fieldset>
                  <fieldset className="a-field" aria-describedby="ap-place-err">
                    <legend className="a-field__label">Where you share links</legend>
                    <p className="a-field__help">Pick all that apply. You&apos;ll get a separate link for each one.</p>
                    <div className="m-placeTiles">
                      {PLACES.map(([value, icon, name, desc]) => (
                        <label key={value} className="m-placeTile">
                          <span className="a-iconTile">
                            <Icon name={icon} />
                          </span>
                          <span>
                            <span className="m-placeTile__name">{name}</span>
                            <span className="m-placeTile__desc">{desc}</span>
                          </span>
                          <input type="checkbox" name="placements" value={value} />
                        </label>
                      ))}
                    </div>
                    <FieldError name="placements" id="ap-place-err" />
                  </fieldset>
                  <div className="a-field">
                    <label className="a-field__label" htmlFor="ap-else">
                      Anything else? <span className="a-field__tag">Optional</span>
                    </label>
                    <textarea className="a-input" id="ap-else" name="anything_else" aria-describedby="ap-else-help" />
                    <p className="a-field__help" id="ap-else-help">
                      What you post about, brands you&apos;ve worked with, anything that helps.
                    </p>
                  </div>
                  <button className="a-button -primary o-formPage__submit" type="submit">
                    Send application
                    <Icon name="i-arrow" className="a-svg a-button__arrow" />
                  </button>
                </StepForm>
              </StepView>
              {/* Application received (also what open applicants see after onboarding) */}
              <StepView step="received">
                <span className="a-status -settling">Pending review</span>
                <h2 className="o-formPage__title" tabIndex={-1}>
                  Thanks, your application is in
                </h2>
                <p className="u-lead o-formPage__lead">
                  The AIC team reviews each application. Once you&apos;re approved, you can accept campaign invites and
                  get your links.
                </p>
                <div className="m-checklist o-formPage__check">
                  <ol className="m-checklist__list" data-steps="">
                    {CHECKLIST.map(([step, label]) => (
                      <StepItem key={step} step={step} className="m-checklist__item">
                        <span className="m-checklist__tile">
                          <Icon name="i-check" />
                        </span>
                        <span>
                          {label}
                          <StepSr />
                        </span>
                      </StepItem>
                    ))}
                  </ol>
                </div>
                {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- plain anchor on purpose: every route loads in full (Home's load sequence runs from the head script) */}
                <a className="a-link o-formPage__back" href="/">
                  Back to home
                </a>
              </StepView>
            </Steps>
          </div>
          {/* the sign-in page's creator card (checkpoint 3 a7), its cap "Once you're approved" (copy.md update 5) */}
          <div className="o-formPage__side -creator" aria-hidden="true">
            <AuthCreatorCard cap="Once you're approved" />
          </div>
        </div>
      </div>
    </main>
  );
}
