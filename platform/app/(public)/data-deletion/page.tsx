import type { Metadata } from 'next';
import { deletionStatus } from '@/lib/server/meta/deletion';

/* AIC Creator Platform: the status page for Instagram and Facebook data deletion requests. Meta shows the person a
   confirmation code and links here; the page says when the request came in and that it's done, nothing about whose
   data it was. */

export const metadata: Metadata = {
  title: 'Data deletion: AIC Creator Platform',
  description: 'Check an Instagram or Facebook data deletion request.',
  robots: { index: false },
};

export const dynamic = 'force-dynamic';

const when = (d: Date) =>
  d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });

export default async function Page({ searchParams }: { searchParams: Promise<{ code?: string }> }) {
  const code = ((await searchParams).code ?? '').trim().toUpperCase().slice(0, 32);
  const found = code ? await deletionStatus(code) : null;
  return (
    <main id="main" tabIndex={-1}>
      <div className="t-public u-onNavy">
        <article className="u-container o-legal u-onLight">
          <h1 className="o-legal__title">Data deletion</h1>
          {code && found ? (
            <>
              <h2>{'Request ' + code}</h2>
              <p>
                {'Received ' + when(found.requestedAt) + '. '}
                {found.doneAt
                  ? 'Everything AIC read through that Instagram or Facebook login was deleted on ' +
                    when(found.doneAt) +
                    '.'
                  : 'It is being processed and will be finished within 30 days.'}
              </p>
            </>
          ) : code ? (
            <p>We couldn&apos;t find a request with that code. Check the code Instagram or Facebook gave you.</p>
          ) : (
            <p>Enter the confirmation code Instagram or Facebook gave you when you asked AIC to delete your data.</p>
          )}
          <form method="get" action="/data-deletion" className="o-legal__form">
            <label htmlFor="dd-code">Confirmation code</label>
            <input id="dd-code" name="code" className="a-input" defaultValue={code} autoComplete="off" required />
            <button type="submit" className="a-button -primary">
              Check
            </button>
          </form>
          <p>
            {'How deletion works is set out in our '}
            <a className="a-link" href="/privacy#delete">
              privacy policy
            </a>
            .
          </p>
        </article>
      </div>
    </main>
  );
}
