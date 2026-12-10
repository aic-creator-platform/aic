'use client';
/* AIC Creator Platform: a password box with an eye button that shows or hides what was typed. Used on sign in, the
   password reset and invited-admin page, and the brand and creator onboarding. The input keeps its name, id and
   attributes, so forms and checks work as before. */
import { useState, type ComponentPropsWithoutRef } from 'react';
import { CheckedInput } from '@/components/ui/Form';

export function PasswordInput({
  checked = false,
  className = 'a-input',
  ...rest
}: Omit<ComponentPropsWithoutRef<'input'>, 'type'> & { name: string; checked?: boolean }) {
  const [shown, setShown] = useState(false);
  const type = shown ? 'text' : 'password';
  return (
    <span className="a-field__pw -eye">
      {checked ? (
        <CheckedInput {...rest} className={className} type={type} />
      ) : (
        <input {...rest} className={className} type={type} />
      )}
      <button
        className="a-field__eye"
        type="button"
        aria-label={shown ? 'Hide password' : 'Show password'}
        aria-pressed={shown}
        onClick={() => setShown(!shown)}
      >
        <svg
          viewBox="0 0 24 24"
          className="a-svg"
          aria-hidden="true"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {shown ? (
            <>
              <path d="M3 3l18 18" />
              <path d="M10.6 6.2A9.8 9.8 0 0 1 12 6c5 0 8.6 3.6 10 6-0.6 1.1-1.6 2.3-2.9 3.3M6.6 7.6C4.6 8.9 3.2 10.7 2 12c1.4 2.4 5 6 10 6 1.4 0 2.7-.3 3.8-.8" />
              <path d="M9.9 10a3 3 0 0 0 4.1 4.1" />
            </>
          ) : (
            <>
              <path d="M2 12c1.4-2.4 5-6 10-6s8.6 3.6 10 6c-1.4 2.4-5 6-10 6S3.4 14.4 2 12z" />
              <circle cx="12" cy="12" r="3" />
            </>
          )}
        </svg>
      </button>
    </span>
  );
}
