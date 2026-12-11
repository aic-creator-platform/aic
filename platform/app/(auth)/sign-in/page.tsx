import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { landingFor } from '@/lib/auth';
import { getViewer } from '@/lib/server/viewer';
import { SignInForm } from './_components/SignInForm';
import { AuthBackdrop } from '@/components/partials/AuthBackdrop';

export const metadata: Metadata = {
  title: 'Sign in: AIC Creator Platform',
  description: 'Sign in to AIC as an admin, brand or creator.',
};

export default async function Page({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  // already signed in: straight to their own area (or the page they were sent here from)
  const v = await getViewer();
  if (v) redirect(landingFor(v.role, (await searchParams).next));
  return (
    <main className="o-appMain -bare" id="main" tabIndex={-1}>
      <div className="t-auth u-onNavy">
        <div className="o-auth -backdrop">
          <AuthBackdrop />
          <div className="o-auth__form u-onLight">
            <h1 className="o-auth__title">Sign in to AIC</h1>
            <SignInForm />
            <div className="o-auth__more">
              <p>
                {'New brand or agency? '}
                <a className="a-link" href="/request-access">
                  Request access
                </a>
              </p>
              <p>
                {'Creator without an invite? '}
                <a className="a-link" href="/apply">
                  Apply as a creator
                </a>
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
