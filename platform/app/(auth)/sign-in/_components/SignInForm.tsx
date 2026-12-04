'use client';
/* AIC Creator Platform: sign in. The role is invisible (spec): signIn (lib/actions) answers with the account's home,
   chosen in lib/auth.ts (by email domain until stage 13). A malformed email or an empty password gets the one
   error line, and focus goes back to the email. A good sign in sets the session cookies (aic_role, aic_user) and
   goes to ?next= (where proxy.ts sent the visitor from) when the role may open it, otherwise to the role's home. */
import { useRef, useState, type FormEvent } from 'react';
import { fieldsOf } from '@/lib/actions';
import { signIn } from '@/lib/actions/forms';
import { landingFor, sessionCookies } from '@/lib/auth';
import { EMAIL } from '@/lib/hooks/useFormCheck';
import { useSearchParam } from '@/lib/hooks/useUrl';

const MISMATCH = "That email and password don't match. Try again, or reset your password.";

export function SignInForm() {
  const email = useRef<HTMLInputElement>(null);
  const [error, setError] = useState('');
  const [shown, setShown] = useState(false);
  const next = useSearchParam('next');

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fields = fieldsOf(e.currentTarget);
    if (
      !EMAIL.test(
        String(fields.email ?? '')
          .trim()
          .toLowerCase(),
      ) ||
      !fields.password
    ) {
      setError(MISMATCH);
      email.current?.focus();
      return;
    }
    setError('');
    const answer = await signIn(fields);
    if (!answer.ok) return;
    sessionCookies(answer.role, String(fields.email)).forEach((c) => (document.cookie = c));
    window.location.assign(landingFor(answer.role, next));
  }

  return (
    <form className="o-auth__fields" noValidate onSubmit={onSubmit}>
      <div className="a-field">
        <label className="a-field__label" htmlFor="si-email">
          Email
        </label>
        <input ref={email} className="a-input" id="si-email" name="email" type="email" autoComplete="email" required />
      </div>
      <div className="a-field">
        <span className="a-field__label">
          <label htmlFor="si-pw">Password</label>
          <a className="a-link" href="/forgot-password">
            Forgot password?
          </a>
        </span>
        <span className="a-field__pw">
          <input
            className="a-input"
            id="si-pw"
            name="password"
            type={shown ? 'text' : 'password'}
            autoComplete="current-password"
            required
            aria-describedby="si-err"
          />
          <button
            className="a-button -secondary -sm"
            type="button"
            aria-pressed={shown ? 'true' : 'false'}
            aria-controls="si-pw"
            onClick={() => setShown(!shown)}
          >
            {shown ? 'Hide' : 'Show'}
          </button>
        </span>
      </div>
      <p className="m-formStatus -fail" id="si-err" role="alert">
        {error}
      </p>
      <button className="a-button -primary -block" type="submit">
        Sign in
      </button>
    </form>
  );
}
