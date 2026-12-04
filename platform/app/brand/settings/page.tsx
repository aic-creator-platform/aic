import type { Metadata } from 'next';
import { DialogRevoke } from '@/components/partials/DialogRevoke';
import { ApiKeys } from '@/components/partials/ApiKeys';
import { QuietTable } from '@/components/table/QuietTable';
import { DialogClose, DialogX } from '@/components/ui/Dialog';
import { DialogConfirm, DialogOpen, Dialogs, ModalDialog } from '@/components/ui/Dialogs';
import { Tab, TabPanel, Tabs } from '@/components/ui/Tabs';
import { disconnectAmazonAds } from '@/lib/actions/forms';
import { ConnectionPill } from './_components/ConnectionPill';
import { getBrand, listBrandActivity, listBrandTeam } from '@/lib/data';
import { AuditTable } from '@/components/partials/AuditTable';
import { STANDIN } from '@/lib/routes';

export async function generateMetadata(): Promise<Metadata> {
  const brand = await getBrand(STANDIN.brandId);
  return {
    title: 'Settings, ' + brand.name + ': AIC Creator Platform',
    description: 'Amazon Ads connection, API keys and team for ' + brand.name + '.',
    robots: { index: false },
  };
}

export default async function Page() {
  const [team, brand, activity] = await Promise.all([
    listBrandTeam(STANDIN.brandId),
    getBrand(STANDIN.brandId),
    listBrandActivity(STANDIN.brandId),
  ]);
  return (
    <main className="o-appMain" id="main" tabIndex={-1}>
      <Dialogs ids={['disconnect', 'revoke-key']}>
        <div className="t-app t-brandSettings">
          <div className="o-appCol">
            <div className="o-pageHead">
              <h1 className="u-title">Settings</h1>
            </div>
            <Tabs ids={['amazon', 'api-keys', 'team', 'activity']} vertical>
              <div className="o-settings">
                <div className="o-settings__tabs" role="tablist" aria-label="Settings" aria-orientation="vertical">
                  <Tab id="amazon" panel="sp-amz" className="o-settings__tab">
                    Amazon connection
                  </Tab>
                  <Tab id="api-keys" panel="sp-key" className="o-settings__tab">
                    API keys
                  </Tab>
                  <Tab id="team" panel="sp-team" className="o-settings__tab">
                    Team
                  </Tab>
                  <Tab id="activity" panel="sp-act" className="o-settings__tab">
                    Activity
                  </Tab>
                </div>
                <TabPanel className="o-settings__panel" id="sp-amz" tab="amazon" tabIndex={0}>
                  <div className="m-card o-connCard">
                    <dl className="m-kv">
                      <div className="m-kv__row">
                        <dt>Amazon Ads</dt>
                        <dd>
                          <ConnectionPill />
                        </dd>
                      </div>
                      <div className="m-kv__row">
                        <dt>{brand.name + ', ' + brand.accountType + ', ' + brand.marketplaceLabel}</dt>
                        <dd className="u-meta">{'Last sync ' + brand.lastSyncAgo}</dd>
                      </div>
                    </dl>
                    <div className="m-card__actions">
                      <a className="a-button -secondary" href="/onboarding/brand?step=2">
                        Reconnect
                      </a>
                      <DialogOpen dialog="disconnect" className="a-button -secondary">
                        Disconnect
                      </DialogOpen>
                    </div>
                  </div>
                </TabPanel>
                <TabPanel className="o-settings__panel" id="sp-key" tab="api-keys" tabIndex={0}>
                  <p className="o-settings__body -first">{'Keys for ' + brand.name + ' only.'}</p>
                  <div className="m-card o-settings__section">
                    <ApiKeys brandId={STANDIN.brandId} />
                  </div>
                </TabPanel>
                <TabPanel className="o-settings__panel" id="sp-team" tab="team" tabIndex={0}>
                  <p className="o-settings__body -first">{'People who can see ' + brand.name + ' in AIC.'}</p>
                  <div className="o-settings__section">
                    <QuietTable
                      data={team}
                      label={brand.name + ' team'}
                      avatar="initials"
                      cols="Name:person|Email:meta|Last active:meta"
                    />
                  </div>
                  <p className="u-note m-team__foot">To add or remove someone, contact the AIC team.</p>
                </TabPanel>
                <TabPanel className="o-settings__panel" id="sp-act" tab="activity" tabIndex={0}>
                  <p className="o-settings__body -first">
                    {'Changes to ' + brand.name + "'s links, rates, statements, reports and connections."}
                  </p>
                  <p className="m-audit__count -brand">{activity.length + ' events, newest first'}</p>
                  <AuditTable events={activity} label={brand.name + ' activity, newest first'} showBrand={false} />
                </TabPanel>
              </div>
            </Tabs>
          </div>
          <DialogRevoke />
          <ModalDialog className="m-dialog" id="disconnect" aria-labelledby="dc-title">
            <div className="m-dialog__head">
              <h2 className="m-dialog__title" id="dc-title">
                Disconnect Amazon Ads?
              </h2>
              <DialogX />
            </div>
            <div className="m-dialog__body">
              <p>Sales stop syncing until you connect again.</p>
            </div>
            <div className="m-dialog__foot">
              <DialogClose className="a-button -secondary">Cancel</DialogClose>
              <DialogConfirm className="a-button -danger" dialog="disconnect" action={disconnectAmazonAds}>
                Disconnect
              </DialogConfirm>
            </div>
          </ModalDialog>
        </div>
      </Dialogs>
    </main>
  );
}
