import type { Metadata } from 'next';
import { getStatementDoc, listCreatorStatementDocs } from '@/lib/data';
import { monthName } from '@/lib/format';
import { ROUTES, STANDIN } from '@/lib/routes';
import { StatementView } from './_components/StatementView';

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const doc = await getStatementDoc((await params).id);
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

/* The static front end showed one stand-in statement; stage 13 lists real ids here. */
export const dynamicParams = false;
export function generateStaticParams() {
  return [{ id: STANDIN.statementId }];
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const doc = await getStatementDoc(id);
  /* the opened statement, then the creator's month still settling, as tabs */
  const docs = [
    doc,
    ...(await listCreatorStatementDocs(doc.creatorId)).filter((d) => d.status === 'settling' && d.id !== doc.id),
  ];
  return (
    <main className="o-appMain" id="main" tabIndex={-1}>
      <StatementView
        docs={docs}
        crumbs={{
          statements: ROUTES.adminStatements,
          creator: ROUTES.adminCreators + '/' + doc.creatorId,
          creatorName: doc.creatorName,
        }}
      />
    </main>
  );
}
