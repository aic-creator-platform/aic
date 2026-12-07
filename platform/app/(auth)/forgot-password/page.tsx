import type { Metadata } from 'next';
import { CheckedInput, FieldError } from '@/components/ui/Form';
import { Icon } from '@/components/ui/Icon';
import { StepForm, StepView, Steps } from '@/components/ui/Steps';
import { requestPasswordReset } from '@/lib/actions/forms';
import { AuthBackdrop } from '@/components/partials/AuthBackdrop';

export const metadata: Metadata = {
  title: 'Reset your password: AIC Creator Platform',
  description: "Enter the email you sign in with, and we'll send you a link to set a new one.",
  robots: { index: false },
};

const RULES = { email: { error: 'Enter an email we can reply to.' } };

export default function Page() {
  return (
    <main className="o-appMain -bare" id="main" tabIndex={-1}>
      <div className="t-auth u-onNavy">
        <div className="o-auth -backdrop">
          <AuthBackdrop />
          <div className="o-auth__form u-onLight">
            <Steps initial="form">
              <StepView step="form">
                <h1 className="o-auth__title">Reset your password</h1>
                <p className="o-auth__lead">
                  Enter the email you sign in with, and we&apos;ll send you a link to set a new one.
                </p>
                <StepForm className="o-auth__fields" next="sent" rules={RULES} action={requestPasswordReset}>
                  <div className="a-field">
                    <label className="a-field__label" htmlFor="fp-email">
                      Email
                    </label>
                    <CheckedInput
                      className="a-input"
                      id="fp-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      aria-describedby="fp-err"
                    />
                    <FieldError name="email" id="fp-err" />
                  </div>
                  <button className="a-button -primary -block" type="submit">
                    Send reset link
                  </button>
                </StepForm>
              </StepView>
              <StepView step="sent" tabIndex={-1}>
                <h2 className="o-auth__title" tabIndex={-1}>
                  Check your email
                </h2>
                <p className="o-auth__lead">
                  If that email has an AIC account, a link to set a new password is on its way.
                </p>
              </StepView>
            </Steps>
            <div className="o-auth__more">
              <p>
                <a className="a-link" href="/sign-in">
                  <Icon name="i-back" />
                  Back to sign in
                </a>
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
