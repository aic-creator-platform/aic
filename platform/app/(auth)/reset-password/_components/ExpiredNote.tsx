'use client';
/* AIC Creator Platform: an expired or used reset link says so under the form (?expired, or Better Auth's
   ?error=INVALID_TOKEN). ResetToken carries the link's ?token= (a reset) or ?invite= (an invited admin's first
   password) into the form, so the server can check it. */
import { useSearchParam } from '@/lib/hooks/useUrl';

export function ResetToken() {
  const token = useSearchParam('token');
  const invite = useSearchParam('invite');
  return (
    <>
      <input type="hidden" name="token" value={token ?? ''} />
      <input type="hidden" name="invite" value={invite ?? ''} />
    </>
  );
}

export function ExpiredNote() {
  const expiredParam = useSearchParam('expired');
  const errorParam = useSearchParam('error');
  const expired = expiredParam !== null || errorParam !== null;
  return (
    <p className="o-auth__expired u-note" hidden={!expired}>
      {'This link has expired. '}
      <a className="a-link" href="/forgot-password">
        Send a new link
      </a>
    </p>
  );
}
