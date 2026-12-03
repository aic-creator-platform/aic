'use client';
/* AIC Creator Platform: an expired reset link (?expired) says so under the form. */
import { useSearchParam } from '@/lib/hooks/useUrl';

export function ExpiredNote() {
  return (
    <p className="o-auth__expired u-note" hidden={useSearchParam('expired') === null}>
      {'This link has expired. '}
      <a className="a-link" href="/forgot-password">
        Send a new link
      </a>
    </p>
  );
}
