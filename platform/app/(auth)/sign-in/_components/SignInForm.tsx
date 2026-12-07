'use client';
/* AIC Creator Platform: sign in. The role is invisible (spec): signIn (lib/actions) answers with the account's home,
   chosen in lib/auth.ts (by email domain until stage 13). A malformed email or an empty password gets the one
   error line, and focus goes back to the email. The server checks the password and sets the session cookie
   (httpOnly: the page never sees it); a good sign in goes to ?next= (where proxy.ts sent the visitor from) when the
   role may open it, otherwise to the role's home. A refused one shows the server's line. */
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { fieldsOf } from '@/lib/actions';
import { signIn, signInProviders } from '@/lib/actions/forms';
import { landingFor } from '@/lib/auth';
import { EMAIL } from '@/lib/hooks/useFormCheck';
import { useSearchParam } from '@/lib/hooks/useUrl';

const MISMATCH = "That email and password don't match. Try again, or reset your password.";

export function SignInForm() {
  const email = useRef<HTMLInputElement>(null);
  const [error, setError] = useState('');
  const [shown, setShown] = useState(false);
  const next = useSearchParam('next');
  const oauthError = useSearchParam('error');
  const [providers, setProviders] = useState<('google' | 'discord')[]>([]);

  // Google and Discord show only when AIC has set them up
  useEffect(() => {
    void signInProviders({}).then(
      (a) => setProviders(a.providers),
      () => {},
    );
  }, []);

  async function social(provider: 'google' | 'discord') {
    const res = await fetch('/api/auth/sign-in/social', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ provider, callbackURL: next || '/', errorCallbackURL: '/sign-in?error=no-account' }),
    });
    const body = (await res.json().catch(() => null)) as { url?: string } | null;
    if (res.ok && body?.url) window.location.assign(body.url);
    else
      setError(
        "We couldn't reach " + (provider === 'google' ? 'Google' : 'Discord') + '. Try again, or use your password.',
      );
  }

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
    let answer: Awaited<ReturnType<typeof signIn>>;
    try {
      answer = await signIn(fields);
    } catch {
      answer = { ok: false, error: "We couldn't reach the server. Check your connection and try again." };
    }
    if (!answer.ok) {
      setError(answer.error);
      email.current?.focus();
      return;
    }
    window.location.assign(landingFor(answer.role, next));
  }

  return (
    <form className="o-auth__fields" method="post" noValidate onSubmit={onSubmit}>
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
        {error ||
          (oauthError
            ? 'There’s no AIC account for that email. Use the email your invite went to, or sign in with your password.'
            : '')}
      </p>
      <button className="a-button -primary -block" type="submit">
        Sign in
      </button>
      {providers.map((p) => (
        <button key={p} className="a-button -secondary -block" type="button" onClick={() => social(p)}>
          {'Continue with ' + (p === 'google' ? 'Google' : 'Discord')}
        </button>
      ))}
    </form>
  );
}
