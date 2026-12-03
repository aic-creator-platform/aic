import type { Metadata } from 'next';
import { Icon } from '@/components/ui/Icon';
import { Money } from '@/components/ui/Money';
import { RetryButton } from '@/components/ui/RetryButton';
import { ReadableWindow } from '@/components/ui/WindowBar';
import { windowDayLabel } from '@/lib/tones';
import { getAdminOverview, getReportingPeriod } from '@/lib/data';
import { count, dollars, moneyText, rangeLabel } from '@/lib/format';
import { ROUTES } from '@/lib/routes';

export const metadata: Metadata = {
  title: 'Overview, all brands: AIC Creator Platform',
  description: 'Creator earnings owed, sales and clicks across every brand, sync health and what needs action.',
  robots: { index: false },
};

export default async function Page() {
  const [o, period] = await Promise.all([getAdminOverview(), getReportingPeriod()]);
  const win = period.days.slice(period.finalDays);
  const a = o.action;
  const lists = [a.applications, a.toLock, a.notConnected, a.failedSyncs];
  return (
    <main className="o-appMain" id="main" tabIndex={-1}>
      <div className="t-app t-adminOverview">
        <div className="o-appCol">
          <div className="o-pageHead">
            <h1 className="u-title">Overview</h1>
            <span className="o-pageHead__meta">{rangeLabel(period.days)}</span>
          </div>
          {/* Sync error row (spec 2b States: a hairline banner row at the top of the column) */}
          <div className="m-banner -fail">
            <Icon name="i-info" />
            <p className="m-banner__text">
              {o.failed.brand +
                "'s Amazon sync failed at " +
                o.failed.failedAt +
                '. Figures are from the last good sync.'}
            </p>
            <RetryButton className="a-button -secondary -sm">Retry now</RetryButton>
          </div>
          {/* Keel figure: November's creator earnings, with the window bar */}
          <section className="m-figure" aria-labelledby="fig-label">
            <div className="m-figure__main">
              <h2 className="m-figure__label" id="fig-label">
                {'Creator earnings for ' + o.month}
              </h2>
              <p className="m-figure__value a-amount">
                <Money v={o.earnings} />
              </p>
              <p className="m-figure__more">
                <span className="a-amount -settling">
                  <Money v={o.settling} />
                </span>
                {' of it is still settling. Ready to lock after ' + o.lockAfter + '.'}
              </p>
              <ReadableWindow
                days={win.map((d, k) => ({
                  label: windowDayLabel(d, k, win.length, moneyText(o.windowValues[k])),
                  age: win.length - k,
                }))}
                barLabel="The last 14 days of clicks, oldest first"
                rest={
                  <>
                    <span>{win[0]}</span>
                    <span>Today</span>
                  </>
                }
              />
              <p className="m-figure__note u-note">
                Attribution data uses a 14 day window, so sales figures keep updating for two weeks after each click.
              </p>
            </div>
          </section>
          {/* Segmented strip (Keel), four tiles */}
          <div className="m-statStrip o-adminStrip">
            <div className="m-statStrip__tile">
              <p className="m-statStrip__label">Sales</p>
              <p className="m-statStrip__value a-amount">{dollars(o.sales)}</p>
              <p className="m-statStrip__meta">
                <span className="a-amount -settling">{'+' + dollars(o.salesSettling)}</span> settling
              </p>
            </div>
            <div className="m-statStrip__tile">
              <p className="m-statStrip__label">Clicks</p>
              <p className="m-statStrip__value">{count(o.clicks)}</p>
              <p className="m-statStrip__meta">Counted at the click</p>
            </div>
            <div className="m-statStrip__tile">
              <p className="m-statStrip__label">Creators active</p>
              <p className="m-statStrip__value">{o.creatorsActive}</p>
              <p className="m-statStrip__meta">{'of ' + o.creatorsAll}</p>
            </div>
            <div className="m-statStrip__tile">
              <p className="m-statStrip__label">Items needing action</p>
              <p className="m-statStrip__value">{lists.reduce((x, y) => x + y, 0)}</p>
              <p className="m-statStrip__meta">{'Across ' + lists.filter(Boolean).length + ' lists'}</p>
            </div>
          </div>
          <div className="m-grid2 o-adminLists">
            {/* Amazon sync health: failures first */}
            <section className="m-card m-listCard" aria-labelledby="sync-title">
              <div className="m-card__title -row">
                <h2 id="sync-title" className="m-listCard__title">
                  Amazon sync
                </h2>
                <a className="a-link m-listCard__link" href={ROUTES.adminSync}>
                  Sync monitoring
                </a>
              </div>
              <ul className="m-listCard__list">
                <li className="m-listCard__row">
                  <span className="m-listCard__what">
                    {o.failed.brand}
                    <small>{'Failed at ' + o.failed.failedAt + ', last good sync ' + o.failed.lastGood}</small>
                  </span>
                  <span className="a-status -fail">Failed</span>
                  <RetryButton className="a-button -secondary -sm">
                    Retry<span className="sr-only">{' ' + o.failed.brand}</span>
                  </RetryButton>
                </li>
                {o.synced.map((b) => (
                  <li className="m-listCard__row" key={b.brand}>
                    <span className="m-listCard__what">
                      {b.brand}
                      <small>{'Synced ' + b.ago}</small>
                    </span>
                    <i className="a-live" aria-hidden="true" />
                  </li>
                ))}
              </ul>
              <p className="m-listCard__foot">{o.syncedMore + ' more brands, all synced'}</p>
            </section>
            {/* Needs action */}
            <section className="m-card m-listCard" aria-labelledby="act-title">
              <div className="m-card__title -row">
                <h2 id="act-title" className="m-listCard__title">
                  Needs action
                </h2>
              </div>
              <ul className="m-listCard__list">
                <li className="m-listCard__row">
                  <span className="m-listCard__what">{a.applications + ' creator applications to review'}</span>
                  <a className="a-button -secondary -sm" href={ROUTES.adminApplications}>
                    Review<span className="sr-only"> applications</span>
                  </a>
                </li>
                <li className="m-listCard__row">
                  <span className="m-listCard__what">
                    {a.toLock + ' ' + a.toLockMonth + ' statements ready to lock'}
                  </span>
                  <a className="a-button -secondary -sm" href={ROUTES.adminStatements + '?status=Approved'}>
                    Open<span className="sr-only">{' ' + a.toLockMonth + ' statements'}</span>
                  </a>
                </li>
                <li className="m-listCard__row">
                  <span className="m-listCard__what">{a.notConnected + " brands haven't connected Amazon Ads"}</span>
                  <a className="a-button -secondary -sm" href={ROUTES.adminBrands}>
                    View<span className="sr-only"> brands</span>
                  </a>
                </li>
                <li className="m-listCard__row">
                  <span className="m-listCard__what">
                    {a.failedSyncs + (a.failedSyncs === 1 ? ' brand sync failed' : ' brand syncs failed')}
                  </span>
                  <RetryButton className="a-button -secondary -sm">
                    Retry<span className="sr-only"> the failed sync</span>
                  </RetryButton>
                </li>
              </ul>
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}
