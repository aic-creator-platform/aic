import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getAdminStatementDocs } from '@/lib/data';
import { monthName } from '@/lib/format';
import { ROUTES } from '@/lib/routes';
import { StatementView } from './_components/StatementView';
import { requireArea } from '@/lib/server/viewer';

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  await requireArea('admin');
  const doc = (await getAdminStatementDocs((await params).id))?.[0];
  if (!doc) return { title: 'Statement not found: AIC Creator Platform', robots: { index: false } };
  return {
    title: 'Statement, ' + doc.creatorName + ', ' + monthName(doc.month) + ': AIC Creator Platform',
    description:
      doc.creatorName +
      "'s " +
      monthName(doc.month) +
      ' statement for ' +
      doc.brand +
      ': commission by placement, retainer and adjustments.',
    robots: { index: false },
  };
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  await requireArea('admin');
  /* the opened statement (by its id, for an admin only), then the same creator and brand's months still settling */
  const docs = await getAdminStatementDocs((await params).id);
  if (!docs?.length) notFound();
  const doc = docs[0];
  return (
    <main className="o-appMain" id="main" tabIndex={-1}>
      <StatementView
        docs={docs}
        crumbs={{
          statements: ROUTES.adminStatements,
          creator: ROUTES.adminCreators + '/' + doc.creatorSlug,
          creatorName: doc.creatorName,
        }}
      />
    </main>
  );
}
