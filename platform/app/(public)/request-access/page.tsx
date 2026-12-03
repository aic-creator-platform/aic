import type { Metadata } from 'next';
import { BrandCrop } from '@/components/partials/BrandCrop';
import { CheckedInput, FieldError } from '@/components/ui/Form';
import { Icon } from '@/components/ui/Icon';
import { StepForm, StepView, Steps } from '@/components/ui/Steps';
import { requestAccess } from '@/lib/actions/forms';

const DESCRIPTION =
  'For Amazon brands and agencies. Track creator sales by creator, campaign and placement, from the tracking link to the monthly statement.';

export const metadata: Metadata = {
  title: 'Request access: AIC Creator Platform',
  description: DESCRIPTION,
  openGraph: {
    type: 'website',
    siteName: 'AIC Creator Platform',
    locale: 'en_US',
    title: 'Request access: AIC Creator Platform',
    description: DESCRIPTION,
  },
};

const RULES = {
  name: { error: 'Enter your name.' },
  work_email: { error: 'Enter an email we can reply to.' },
  you_are: { error: 'Choose one.', group: true },
  brand_registry: { error: 'Choose one.', group: true },
};

const YOU_ARE: [string, string][] = [
  ['brand', 'A brand selling on Amazon'],
  ['agency', 'An agency running creator programs for brands'],
];
const REGISTRY: [string, string][] = [
  ['enrolled', 'Enrolled in Brand Registry'],
  ['vendor', "We're a vendor"],
  ['not-yet', 'Not yet'],
  ['not-sure', 'Not sure'],
];

function Choices({ name, options, className }: { name: string; options: [string, string][]; className: string }) {
  return (
    <div className={className}>
      {options.map(([value, label]) => (
        <label key={value} className="m-choice">
          <input type="radio" name={name} value={value} />
          {label}
        </label>
      ))}
    </div>
  );
}

export default function Page() {
  return (
    <main id="main" tabIndex={-1}>
      <div className="t-public u-onNavy">
        <div className="u-container o-formPage">
          <div className="o-formPage__form">
            <Steps initial="form">
              <StepView step="form">
                <h1 className="o-formPage__title">Request access to AIC</h1>
                <p className="u-lead o-formPage__lead">
                  AIC tracks what each creator sells for your brand on Amazon, link by link, and turns it into
                  commissions and monthly statements. Tell us about your brand or agency, and the AIC team will set up
                  your account.
                </p>
                <div className="m-banner u-onLight">
                  <Icon name="i-info" />
                  <p className="m-banner__text">
                    Amazon Attribution is only available to sellers enrolled in Brand Registry and to vendors, in
                    supported marketplaces, so each brand must qualify.
                  </p>
                </div>
                <StepForm className="o-formPage__fields u-onLight" next="sent" rules={RULES} action={requestAccess}>
                  <div className="a-field">
                    <label className="a-field__label" htmlFor="ra-name">
                      Your name
                    </label>
                    <CheckedInput
                      className="a-input"
                      id="ra-name"
                      name="name"
                      type="text"
                      autoComplete="name"
                      aria-describedby="ra-name-err"
                    />
                    <FieldError name="name" id="ra-name-err" />
                  </div>
                  <div className="a-field">
                    <label className="a-field__label" htmlFor="ra-email">
                      Work email
                    </label>
                    <CheckedInput
                      className="a-input"
                      id="ra-email"
                      name="work_email"
                      type="email"
                      autoComplete="email"
                      aria-describedby="ra-email-err"
                    />
                    <FieldError name="work_email" id="ra-email-err" />
                  </div>
                  <div className="a-field">
                    <label className="a-field__label" htmlFor="ra-co">
                      Company name
                    </label>
                    <input className="a-input" id="ra-co" name="company_name" type="text" autoComplete="organization" />
                  </div>
                  <fieldset className="a-field" aria-describedby="ra-type-err">
                    <legend className="a-field__label">You are</legend>
                    <Choices name="you_are" options={YOU_ARE} className="m-choices" />
                    <FieldError name="you_are" id="ra-type-err" />
                  </fieldset>
                  <div className="a-field">
                    <label className="a-field__label" htmlFor="ra-mkt">
                      Amazon marketplaces
                    </label>
                    <input
                      className="a-input"
                      id="ra-mkt"
                      name="amazon_marketplaces"
                      type="text"
                      aria-describedby="ra-mkt-help"
                    />
                    <p className="a-field__help" id="ra-mkt-help">
                      Where your products sell, for example Amazon.com.
                    </p>
                  </div>
                  <fieldset className="a-field" aria-describedby="ra-br-err">
                    <legend className="a-field__label">Brand Registry</legend>
                    <Choices name="brand_registry" options={REGISTRY} className="m-choices -two" />
                    <FieldError name="brand_registry" id="ra-br-err" />
                  </fieldset>
                  <div className="a-field">
                    <label className="a-field__label" htmlFor="ra-cr">
                      Roughly how many creators do you work with? <span className="a-field__tag">Optional</span>
                    </label>
                    <input className="a-input" id="ra-cr" name="creator_count" type="text" inputMode="numeric" />
                  </div>
                  <div className="a-field">
                    <label className="a-field__label" htmlFor="ra-else">
                      Anything else we should know? <span className="a-field__tag">Optional</span>
                    </label>
                    <textarea className="a-input" id="ra-else" name="anything_else" />
                  </div>
                  <button className="a-button -primary o-formPage__submit" type="submit">
                    Send request
                    <Icon name="i-arrow" className="a-svg a-button__arrow" />
                  </button>
                </StepForm>
              </StepView>
              <StepView step="sent">
                <h2 className="o-formPage__title" tabIndex={-1}>
                  Thanks, your request is in
                </h2>
                <p className="u-lead o-formPage__lead">
                  The AIC team will reply by email. If your brand qualifies, they&apos;ll set up your account and send
                  you an invite to set your password.
                </p>
                {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- plain anchor on purpose: every route loads in full (Home's load sequence runs from the head script) */}
                <a className="a-button -primary" href="/">
                  Back to home
                </a>
              </StepView>
            </Steps>
          </div>
          {/* the brand overview crop is aria-hidden, with its own screen-reader line */}
          <div className="o-formPage__side">
            <p className="sr-only">
              A brand&apos;s overview in AIC: final sales from creators, what is still settling, and sales by placement.
            </p>
            <BrandCrop />
          </div>
        </div>
      </div>
    </main>
  );
}
