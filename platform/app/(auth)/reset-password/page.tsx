import type { Metadata } from 'next';
import { FieldError } from '@/components/ui/Form';
import { PasswordInput } from '@/components/ui/PasswordInput';
import { StepForm, StepView, Steps } from '@/components/ui/Steps';
import { setNewPassword } from '@/lib/actions/forms';
import { ExpiredNote, ResetToken } from './_components/ExpiredNote';
import { AuthBackdrop } from '@/components/partials/AuthBackdrop';

export const metadata: Metadata = {
  title: 'Set a new password: AIC Creator Platform',
  description: 'Set a new password for your AIC account.',
  robots: { index: false },
};

const RULES = { new_password_again: { error: "The passwords don't match.", match: 'new_password' } };

export default function Page() {
  return (
    <main className="o-appMain -bare" id="main" tabIndex={-1}>
      <div className="t-auth u-onNavy">
        <div className="o-auth -backdrop">
          <AuthBackdrop />
          <div className="o-auth__form u-onLight">
            <Steps initial="form">
              <StepView step="form">
                <h1 className="o-auth__title">Set a new password</h1>
                <StepForm className="o-auth__fields" next="done" rules={RULES} action={setNewPassword}>
                  {/* the link's ?token= (a reset) or ?invite= (an invited admin) goes to the server with the form */}
                  <ResetToken />
                  <div className="a-field">
                    <label className="a-field__label" htmlFor="rp-pw">
                      New password
                    </label>
                    <PasswordInput id="rp-pw" name="new_password" autoComplete="new-password" />
                  </div>
                  <div className="a-field">
                    <label className="a-field__label" htmlFor="rp-pw2">
                      Type it again
                    </label>
                    <PasswordInput
                      checked
                      id="rp-pw2"
                      name="new_password_again"
                      autoComplete="new-password"
                      aria-describedby="rp-err"
                    />
                    <FieldError name="new_password_again" id="rp-err" />
                  </div>
                  <button className="a-button -primary -block" type="submit">
                    Save password
                  </button>
                </StepForm>
                <ExpiredNote />
              </StepView>
              <StepView step="done" tabIndex={-1}>
                <h2 className="o-auth__title" tabIndex={-1}>
                  Password saved
                </h2>
                <p className="o-auth__lead">Sign in with your new password.</p>
                <a className="a-button -primary -block" href="/sign-in">
                  Sign in
                </a>
              </StepView>
            </Steps>
          </div>
        </div>
      </div>
    </main>
  );
}
