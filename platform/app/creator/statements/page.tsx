import type { Metadata } from 'next';
import { Icon } from '@/components/ui/Icon';
import { Tab, TabPanel, Tabs } from '@/components/ui/Tabs';
import { EarnTile } from '@/components/partials/EarnTile';
import { StatementSheet, StatementSummary } from '@/components/partials/Statement';
import { getCreator, listCreatorStatementDocs } from '@/lib/data';
import { monthName } from '@/lib/format';
import { STANDIN } from '@/lib/routes';

export async function generateMetadata(): Promise<Metadata> {
  const me = await getCreator(STANDIN.creatorId);
  return {
    title: 'Statements, ' + me.name + ': AIC Creator Platform',
    description: 'Your monthly statements: commission by placement, retainer and adjustments.',
    robots: { index: false },
  };
}

const REFUND_NOTE =
  'Amazon Attribution reports purchases and sales but not returns, so refunds are recorded as adjustments by your admin and shown clearly on your statement.';

export default async function Page() {
  const docs = await listCreatorStatementDocs(STANDIN.creatorId);
  const ids = docs.map((d) => d.month);
  return (
    <main className="o-appMain" id="main" tabIndex={-1}>
      <div className="t-app t-creator">
        <div className="o-appCol">
          <h1 className="u-title">Statements</h1>
          <p className="o-pageHead__intro">
            One statement a month: commission by placement, any retainer and any refund adjustments.
          </p>
          <div className="o-creatorPage">
            <div className="o-creatorPage__main">
              <Tabs ids={ids} vertical>
                <div
                  className="m-tile m-statements -page"
                  role="tablist"
                  aria-label="Statements"
                  aria-orientation="vertical"
                >
                  {docs.map((doc) => (
                    <Tab key={doc.id} id={doc.month} panel={'sp-' + doc.month} className="m-statements__row">
                      <StatementSummary doc={doc} />
                      <Icon name="i-chev-right" className="a-svg m-statements__chev" />
                    </Tab>
                  ))}
                </div>
                {docs.map((doc) => (
                  <TabPanel key={doc.id} className="m-tabPanel -sheet" id={'sp-' + doc.month} tab={doc.month}>
                    <StatementSheet doc={doc} label={'Statement, ' + monthName(doc.month)} refundNote={REFUND_NOTE} />
                  </TabPanel>
                ))}
              </Tabs>
            </div>
            <div className="o-creatorPage__side">
              <EarnTile />
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
