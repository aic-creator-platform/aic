import type { Metadata } from 'next';
import { QuietTable } from '@/components/table/QuietTable';
import { adminStatementSheet } from '@/components/table/sheets';
import { OutsideTableBox, TableActive, TableBox } from '@/components/table/TableBox';
import { DialogX } from '@/components/ui/Dialog';
import { DialogOpen, Dialogs, ModalDialog } from '@/components/ui/Dialogs';
import { Icon } from '@/components/ui/Icon';
import { Tab, TabPanel, Tabs } from '@/components/ui/Tabs';
import { FinanceExport } from './_components/FinanceExport';
import { PayoutBatches, PayoutsProvider, Reconciliation } from './_components/Payouts';
import { STATUSES, Statements } from './_components/Statements';
import {
  getCreator,
  getStatementMonths,
  listBrands,
  listPayoutBatches,
  listReconMonths,
  listStatements,
} from '@/lib/data';
import { monthName, pageLabel } from '@/lib/format';
import { ROUTES, STANDIN } from '@/lib/routes';
import { options } from '@/lib/tables';

export const metadata: Metadata = {
  title: 'Statements and payouts: AIC Creator Platform',
  description: 'Monthly creator statements: approve, lock, reconcile and export for finance.',
  robots: { index: false },
};

export default async function Page() {
  const [sm, brands, linked, recon, batches] = await Promise.all([
    getStatementMonths(),
    listBrands(),
    getCreator(STANDIN.creatorId),
    listReconMonths(),
    listPayoutBatches(),
  ]);
  const oct = sm.current;
  const nov = sm.months.find((x) => x.settling)!.month;
  const [octRows, novRows, octSheet, novSheet] = await Promise.all([
    listStatements(oct as '2026-10'),
    listStatements(nov as '2026-11'),
    adminStatementSheet(monthName(oct)),
    adminStatementSheet(monthName(nov)),
  ]);
  const byMonth = (m: string) => sm.months.find((x) => x.month === m)!;
  const total = (m: string) => Object.values(byMonth(m).counts!).reduce((a, b) => a + b, 0);
  /* the month the screen opens on first, then the other months with counts */
  const chipMonths = [sm.current, ...sm.months.filter((x) => x.counts && x.month !== sm.current).map((x) => x.month)];
  const cards = 'Creator|Brand|Total|Status';
  return (
    <main className="o-appMain" id="main" tabIndex={-1}>
      <Dialogs ids={['export-finance']}>
        <PayoutsProvider initial={batches}>
          <TableBox chips={STATUSES}>
            <div className="t-app t-adminStatements">
              <div className="o-appCol">
                <div className="o-pageHead">
                  <h1 className="u-title">Statements and payouts</h1>
                  <div className="o-pageHead__actions">
                    <DialogOpen dialog="export-finance" className="a-button -ghost">
                      <Icon name="i-download" />
                      Export for finance
                    </DialogOpen>
                  </div>
                </div>
                <Tabs ids={['statements', 'reconciliation', 'payouts']}>
                  <div className="m-tabs" role="tablist" aria-label="Statements and payouts">
                    <Tab id="statements" panel="p-st" className="m-tabs__tab">
                      Statements
                    </Tab>
                    <Tab id="reconciliation" panel="p-re" className="m-tabs__tab">
                      Reconciliation
                    </Tab>
                    <Tab id="payouts" panel="p-po" className="m-tabs__tab">
                      Payouts
                    </Tab>
                  </div>
                  <TabPanel className="m-tabPanel" id="p-st" tab="statements">
                    <Statements
                      months={sm.months.map((x) => ({ month: x.month, label: monthName(x.month) }))}
                      current={sm.current}
                      settling={nov}
                      lockAfter={sm.lockAfter}
                      brands={options(brands, 'Brand')}
                      chips={chipMonths.map((m) => ({ month: m, counts: byMonth(m).counts! }))}
                      tables={[
                        {
                          month: oct,
                          pager: pageLabel(total(oct)),
                          node: (
                            <QuietTable
                              data={octRows}
                              tableKey={oct}
                              label={monthName(oct) + ' statements'}
                              select
                              sheet={octSheet}
                              cards={cards}
                              avatar="portrait"
                              filter="Status"
                              links={linked.name + '>' + ROUTES.adminStatement}
                              cols="Creator:person|Brand:text|Commission:money|Retainer:money|Adjustments:money|Total:money|Status:pill|Paid on:meta|Method:meta|Reference:meta"
                            />
                          ),
                        },
                        {
                          month: nov,
                          pager: pageLabel(total(nov)),
                          node: (
                            <QuietTable
                              data={novRows}
                              tableKey={nov}
                              label={monthName(nov) + ' statements'}
                              select
                              sheet={novSheet}
                              cards={cards}
                              avatar="portrait"
                              extra="Status:Settling"
                              cols="Creator:person|Brand:text|Commission:settle|Retainer:money|Adjustments:money|Total:settle"
                            />
                          ),
                        },
                      ]}
                    />
                  </TabPanel>
                  <TabPanel className="m-tabPanel" id="p-re" tab="reconciliation">
                    <p className="o-pageHead__intro -flush">
                      Check each month&apos;s locked statements against what was paid out. Open a month to see the
                      statements behind its difference.
                    </p>
                    <div className="m-gap" />
                    <TableActive value={false}>
                      <OutsideTableBox>
                        <Reconciliation months={recon} />
                      </OutsideTableBox>
                    </TableActive>
                  </TabPanel>
                  <TabPanel className="m-tabPanel" id="p-po" tab="payouts">
                    <p className="o-pageHead__intro -flush">
                      Each payout batch: the statements paid together, on one date, by one method.
                    </p>
                    <div className="m-gap" />
                    <PayoutBatches />
                  </TabPanel>
                </Tabs>
              </div>
              <ModalDialog className="m-dialog" id="export-finance" aria-labelledby="ef-title">
                <div className="m-dialog__head">
                  <h2 className="m-dialog__title" id="ef-title">
                    Export for finance
                  </h2>
                  <DialogX />
                </div>
                <div className="m-dialog__body">
                  <p>
                    A CSV of approved, locked and paid statements for the month you choose, with each paid
                    statement&apos;s paid date, method and reference.
                  </p>
                  <div className="a-field">
                    <label className="a-field__label" htmlFor="ef-month">
                      Month
                    </label>
                    <span className="a-select -field">
                      <select id="ef-month">
                        {sm.months
                          .filter((x) => !x.settling)
                          .map((x) => (
                            <option key={x.month}>{monthName(x.month)}</option>
                          ))}
                      </select>
                      <Icon name="i-chev" />
                    </span>
                  </div>
                </div>
                <div className="m-dialog__foot">
                  <FinanceExport />
                </div>
              </ModalDialog>
            </div>
          </TableBox>
        </PayoutsProvider>
      </Dialogs>
    </main>
  );
}
