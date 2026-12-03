import type { Metadata } from 'next';
import { ApiKeys } from '@/components/partials/ApiKeys';
import { DialogRevoke } from '@/components/partials/DialogRevoke';
import { DialogX } from '@/components/ui/Dialog';
import { DialogConfirm, DialogOpen, Dialogs, ModalDialog } from '@/components/ui/Dialogs';
import { Icon } from '@/components/ui/Icon';
import { Money } from '@/components/ui/Money';
import { SavedSwitch } from '@/components/ui/SavedSwitch';
import { Tab, TabPanel, Tabs } from '@/components/ui/Tabs';
import { ToastButton } from '@/components/ui/ToastButton';
import { createApiKey } from '@/lib/actions/forms';
import { getBrand, getBrandOverview, getDiscordPreview, getPlatformSettings, listBrands } from '@/lib/data';
import { totals } from '@/lib/overview';
import { STANDIN } from '@/lib/routes';
import { options } from '@/lib/tables';
import { SubscriptionHook } from './_components/SubscriptionHook';
import { WhiteLabel } from './_components/WhiteLabel';

export const metadata: Metadata = {
  title: 'Settings: AIC Creator Platform',
  description: 'Amazon Ads API access, Discord, brand API keys, white-label and subscription hooks.',
  robots: { index: false },
};

const TABS: [string, string, string][] = [
  ['amazon', 'sp-amz', 'Amazon Ads API'],
  ['discord', 'sp-dis', 'Discord'],
  ['api-keys', 'sp-key', 'API keys'],
  ['white-label', 'sp-wl', 'White-label'],
  ['subscriptions', 'sp-sub', 'Subscriptions'],
];

const MARK_SRCSET = '/brand/aic-mark-64.webp 1x, /brand/aic-mark-128.webp 2x, /brand/aic-mark-256.webp 3x';

function DiscordWho() {
  return (
    <p className="m-discord__who">
      {/* eslint-disable-next-line @next/next/no-img-element -- a fixed-size mark or avatar with its own srcset; images are unoptimized (next.config.ts) */}
      <img
        className="a-mark"
        src="/brand/aic-mark-64.webp"
        srcSet={MARK_SRCSET}
        width="64"
        height="64"
        alt=""
        decoding="async"
      />
      AIC
    </p>
  );
}

export default async function Page() {
  const [ps, dp, brand, ov, brands] = await Promise.all([
    getPlatformSettings(),
    getDiscordPreview(),
    getBrand(STANDIN.brandId),
    getBrandOverview(STANDIN.brandId),
    listBrands(),
  ]);
  return (
    <main className="o-appMain" id="main" tabIndex={-1}>
      <Dialogs ids={['create-key', 'revoke-key']}>
        <div className="t-app t-adminSettings">
          <div className="o-appCol">
            <div className="o-pageHead">
              <h1 className="u-title">Settings</h1>
            </div>
            <Tabs ids={TABS.map((t) => t[0])} vertical>
              <div className="o-settings">
                <div className="o-settings__tabs" role="tablist" aria-label="Settings" aria-orientation="vertical">
                  {TABS.map(([tab, panel, label]) => (
                    <Tab key={tab} id={tab} panel={panel} className="o-settings__tab">
                      {label}
                    </Tab>
                  ))}
                </div>
                <TabPanel className="o-settings__panel" id="sp-amz" tab="amazon" tabIndex={0}>
                  <div className="o-settings__head">
                    <h2 className="o-settings__title">Amazon Ads API access</h2>
                    <span className="a-status -final">Approved</span>
                  </div>
                  <p className="o-settings__body">
                    AIC needs its own Amazon Ads API access as a tool provider. Each brand then connects its own Amazon
                    Ads account.
                  </p>
                </TabPanel>
                <TabPanel className="o-settings__panel" id="sp-dis" tab="discord" tabIndex={0}>
                  <h2 className="o-settings__title">Discord notifications</h2>
                  <p className="o-settings__body">
                    Post to a Discord channel when a creator applies and when a creator finishes an onboarding step.
                  </p>
                  <div className="o-settings__section">
                    <div className="a-field">
                      <label className="a-field__label" htmlFor="dc-hook">
                        Webhook URL
                      </label>
                      <input
                        className="a-input"
                        id="dc-hook"
                        name="discord_webhook_url"
                        type="url"
                        defaultValue={ps.discord.webhookUrl}
                        aria-describedby="dc-hook-help"
                      />
                      <p className="a-field__help" id="dc-hook-help">
                        Create a webhook in your Discord channel&apos;s Integrations settings and paste its URL here.
                      </p>
                    </div>
                    <div className="m-switches">
                      <SavedSwitch defaultChecked={ps.discord.onApplication}>
                        <span className="a-switch__label">New creator application</span>
                      </SavedSwitch>
                      <SavedSwitch defaultChecked={ps.discord.onStep}>
                        <span className="a-switch__label">Onboarding step finished</span>
                      </SavedSwitch>
                    </div>
                    <div className="m-card__actions">
                      <ToastButton className="a-button -secondary" message="Test message sent to Discord">
                        <Icon name="i-discord" />
                        Send a test message
                      </ToastButton>
                    </div>
                  </div>
                  <div className="o-settings__section" aria-hidden="true">
                    <div className="m-discord">
                      <DiscordWho />
                      <div className="m-discord__embed">
                        <p className="m-discord__title">New creator application</p>
                        <p>{dp.application.name + ', @' + dp.application.handle}</p>
                        <p>{dp.application.accounts.join(', ')}</p>
                        <p>{'Shares links in: ' + dp.application.placements.join(', ')}</p>
                        <span className="m-discord__link">Review in AIC</span>
                      </div>
                    </div>
                    <div className="m-discord">
                      <DiscordWho />
                      <div className="m-discord__embed">
                        <p>
                          {dp.step.creator +
                            ' chose placements for ' +
                            dp.step.campaign +
                            ', ' +
                            dp.step.brand +
                            ': ' +
                            dp.step.placements.join(', ') +
                            '.'}
                        </p>
                        <span className="m-discord__link">Open creator</span>
                      </div>
                    </div>
                  </div>
                </TabPanel>
                <TabPanel className="o-settings__panel" id="sp-key" tab="api-keys" tabIndex={0}>
                  <div className="o-settings__head">
                    <h2 className="o-settings__title">Brand API keys</h2>
                    <DialogOpen dialog="create-key" className="a-button -primary">
                      <Icon name="i-plus" />
                      Create key
                    </DialogOpen>
                  </div>
                  <p className="o-settings__body">Each key belongs to one brand.</p>
                  <div className="m-card o-settings__section">
                    <ApiKeys brandId={STANDIN.brandId} />
                    <ApiKeys brandId={STANDIN.brandId} others />
                  </div>
                </TabPanel>
                <TabPanel className="o-settings__panel" id="sp-wl" tab="white-label" tabIndex={0}>
                  <h2 className="o-settings__title">White-label</h2>
                  <p className="o-settings__body">
                    Change the name, logo and colours people see when AIC runs under another brand or agency.
                  </p>
                  <WhiteLabel wl={ps.whiteLabel} figure={<Money v={totals(ov, 'sales').fin} />} />
                </TabPanel>
                <TabPanel className="o-settings__panel" id="sp-sub" tab="subscriptions" tabIndex={0}>
                  <h2 className="o-settings__title">Subscription hooks</h2>
                  <p className="o-settings__body">
                    Send subscription events to your billing system when AIC is sold to other brands and agencies.
                  </p>
                  <SubscriptionHook url={ps.subscriptions.endpointUrl} />
                </TabPanel>
              </div>
            </Tabs>
          </div>
          <DialogRevoke />
          <ModalDialog className="m-dialog" id="create-key" aria-labelledby="ck-title">
            <div className="m-dialog__head">
              <h2 className="m-dialog__title" id="ck-title">
                Create key
              </h2>
              <DialogX />
            </div>
            <div className="m-dialog__body">
              <div className="a-field">
                <label className="a-field__label" htmlFor="ck-brand">
                  Brand
                </label>
                <span className="a-select -field">
                  <select id="ck-brand" defaultValue={brand.name}>
                    {options(brands, 'Brand').map((b) => (
                      <option key={b}>{b}</option>
                    ))}
                  </select>
                  <Icon name="i-chev" />
                </span>
              </div>
              <div className="a-field">
                <label className="a-field__label" htmlFor="ck-name">
                  Key name
                </label>
                <input className="a-input" id="ck-name" type="text" />
              </div>
            </div>
            <div className="m-dialog__foot">
              <DialogConfirm className="a-button -primary" dialog="create-key" action={createApiKey}>
                Create key
              </DialogConfirm>
            </div>
          </ModalDialog>
        </div>
      </Dialogs>
    </main>
  );
}
