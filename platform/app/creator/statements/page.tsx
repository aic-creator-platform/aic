import type { Metadata } from 'next';
import { Icon } from '@/components/ui/Icon';
import { Tab, TabPanel, Tabs } from '@/components/ui/Tabs';
import { EarnTile } from '@/components/partials/EarnTile';
import { StatementSheet, StatementSummary } from '@/components/partials/Statement';
import { getCreator, listCreatorStatementDocs } from '@/lib/data';
import { monthName } from '@/lib/format';
import { requireArea } from '@/lib/server/viewer';

export async function generateMetadata(): Promise<Metadata> {
  const v = await requireArea('creator');
  const me = await getCreator(v.creatorId ?? '');
  return {
    title: 'Statements, ' + me.name + ': AIC Creator Platform',
    description: 'Your monthly statements: commission by placement, retainer and adjustments.',
    robots: { index: false },
  };
}

const REFUND_NOTE =
  'Amazon Attribution reports purchases and sales but not returns, so refunds are recorded as adjustments by your admin and shown clearly on your statement.';

export default async function Page() {
  const v = await requireArea('creator');
  const docs = await listCreatorStatementDocs(v.creatorId ?? '');
  // one tab per statement, named by its month ("2026-11", which Home links to); a second brand's statement for the
  // same month gets a number after it ("2026-11-2")
  const seen = new Map<string, number>();
  const tabOf = new Map(
    docs.map((d) => {
      const n = (seen.get(d.month) ?? 0) + 1;
      seen.set(d.month, n);
      return [d.id, n === 1 ? d.month : d.month + '-' + n];
    }),
  );
  const ids = docs.map((d) => tabOf.get(d.id)!);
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
              {docs.length === 0 && (
                <div className="m-tile m-statements -page">
                  <p className="m-campNote">
                    No statements yet. You get one for each month you have sales or a retainer, and it shows here.
                  </p>
                </div>
              )}
              {docs.length > 0 && (
                <Tabs ids={ids} vertical>
                  <div
                    className="m-tile m-statements -page"
                    role="tablist"
                    aria-label="Statements"
                    aria-orientation="vertical"
                  >
                    {docs.map((doc) => (
                      <Tab
                        key={doc.id}
                        id={tabOf.get(doc.id)!}
                        panel={'sp-' + tabOf.get(doc.id)}
                        className="m-statements__row"
                      >
                        <StatementSummary doc={doc} />
                        <Icon name="i-chev-right" className="a-svg m-statements__chev" />
                      </Tab>
                    ))}
                  </div>
                  {docs.map((doc) => (
                    <TabPanel
                      key={doc.id}
                      className="m-tabPanel -sheet"
                      id={'sp-' + tabOf.get(doc.id)}
                      tab={tabOf.get(doc.id)!}
                    >
                      <StatementSheet
                        doc={doc}
                        label={'Statement, ' + monthName(doc.month) + ', ' + doc.brand}
                        refundNote={REFUND_NOTE}
                      />
                    </TabPanel>
                  ))}
                </Tabs>
              )}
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
