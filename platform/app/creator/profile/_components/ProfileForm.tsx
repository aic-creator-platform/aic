'use client';
/* AIC Creator Platform: the creator's profile: about you, social accounts, placements and the payout email. Save
   checks the email and that at least one placement stays on (checkpoint 3 a5, copy.md update 3), then saves. */
import type { FormEvent, ReactNode } from 'react';
import { useToast } from '@/components/providers/ToastProvider';
import { SocialAccounts, type SocialAccount } from '@/components/partials/SocialAccounts';
import { fieldsOf, submit } from '@/lib/actions';
import { saveProfile } from '@/lib/actions/forms';
import { useFormCheck } from '@/lib/hooks/useFormCheck';

const RULES = {
  email: { error: 'Enter an email we can reply to.' },
  placements: { error: 'Choose at least one.', group: true },
};

export function ProfileForm({
  me,
  placeTiles,
}: {
  me: { name: string; email: string; payoutEmail?: string; accounts: SocialAccount[] };
  placeTiles: ReactNode;
}) {
  const toast = useToast();
  const check = useFormCheck(RULES);
  const save = async (e: FormEvent<HTMLButtonElement>) => {
    const form = e.currentTarget.form!;
    if (check.check(form) && (await submit(saveProfile, fieldsOf(form)))) toast('Saved');
  };
  return (
    <form className="o-profile" noValidate onInput={check.onInput} onSubmit={(e) => e.preventDefault()}>
      <section className="m-card o-profile__sec" aria-labelledby="pf-about">
        <h2 className="o-settings__title" id="pf-about">
          About you
        </h2>
        <div className="m-fieldRow o-profile__fields">
          <div className="a-field">
            <label className="a-field__label" htmlFor="pf-name">
              Name
            </label>
            <input
              className="a-input"
              id="pf-name"
              name="name"
              type="text"
              autoComplete="name"
              defaultValue={me.name}
            />
          </div>
          <div className="a-field">
            <label className="a-field__label" htmlFor="pf-email">
              Email
            </label>
            <input
              className="a-input"
              id="pf-email"
              name="email"
              type="email"
              autoComplete="email"
              defaultValue={me.email}
              aria-invalid={check.invalid('email')}
              aria-describedby="pf-email-err"
            />
            <p className="a-field__error" id="pf-email-err">
              {check.error('email')}
            </p>
          </div>
        </div>
      </section>
      <section className="m-card o-profile__sec" aria-labelledby="pf-social">
        <h2 className="o-settings__title" id="pf-social">
          Social accounts
        </h2>
        <SocialAccounts accounts={me.accounts} />
      </section>
      <section className="m-card o-profile__sec" aria-labelledby="pf-place">
        <h2 className="o-settings__title" id="pf-place">
          Placements you use
        </h2>
        <fieldset className="a-field o-profile__fields" aria-describedby="pf-place-err">
          <legend className="sr-only">Placements you use</legend>
          {placeTiles}
          <p className="a-field__error" id="pf-place-err">
            {check.error('placements')}
          </p>
        </fieldset>
      </section>
      <section className="m-card o-profile__sec" id="payout" aria-labelledby="pf-pay">
        <h2 className="o-settings__title" id="pf-pay">
          Payout details
        </h2>
        <div className="a-field o-profile__fields">
          <label className="a-field__label" htmlFor="pf-pay-email">
            Payout email
          </label>
          <input
            className="a-input"
            id="pf-pay-email"
            name="payout_email"
            type="email"
            defaultValue={me.payoutEmail}
            aria-describedby="pf-pay-help"
          />
          <p className="a-field__help" id="pf-pay-help">
            The email AIC uses for your payouts.
          </p>
        </div>
      </section>
      <section className="m-card o-profile__sec" aria-labelledby="pf-pw">
        <h2 className="o-settings__title" id="pf-pw">
          Password
        </h2>
        <div className="o-profile__fields">
          <a className="a-button -secondary" href="/reset-password">
            Change password
          </a>
        </div>
      </section>
      <div className="o-profile__acts">
        <a className="a-button -secondary" href="/sign-in">
          Sign out
        </a>
        <button className="a-button -primary" type="button" onClick={save}>
          Save changes
        </button>
      </div>
    </form>
  );
}
