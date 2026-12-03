'use client';
/* AIC Creator Platform: sign in. The role is invisible (spec): signIn (lib/actions) answers with the account's home,
   chosen in lib/auth.ts (by email domain until stage 13). A malformed email or an empty password gets the one
   error line, and focus goes back to the email. */
import { useRef, useState, type FormEvent } from 'react';
import { fieldsOf } from '@/lib/actions';
import { signIn } from '@/lib/actions/forms';
import { EMAIL } from '@/lib/hooks/useFormCheck';

const MISMATCH = "That email and password don't match. Try again, or reset your password.";

export function SignInForm() {
  const email = useRef<HTMLInputElement>(null);
  const [error, setError] = useState('');
  const [shown, setShown] = useState(false);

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
    if (answer.ok) window.location.assign(answer.home);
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
