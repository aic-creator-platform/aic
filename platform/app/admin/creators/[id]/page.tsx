import type { Metadata } from 'next';
import { Img } from '@/components/media/Img';
import { DialogInviteCreators } from '@/components/partials/DialogInviteCreators';
import { QuietTable } from '@/components/table/QuietTable';
import { DialogOpen, Dialogs } from '@/components/ui/Dialogs';
import { Icon } from '@/components/ui/Icon';
import { Money } from '@/components/ui/Money';
import {
  getCreator,
  getCreatorStats,
  listCommissionRules,
  listCreatorLinks,
  listCreatorStatementDocs,
  listCreatorStatements,
} from '@/lib/data';
import { count, monthName } from '@/lib/format';
import { ROUTES, STANDIN } from '@/lib/routes';

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const me = await getCreator((await params).id);
  return {
    title: me.name + ': AIC Creator Platform',
    description: me.name + ' on AIC: social accounts, links, commission rules and statements.',
    robots: { index: false },
  };
}

/* The static front end showed one stand-in creator; stage 13 lists real ids here. */
export const dynamicParams = false;
export function generateStaticParams() {
  return [{ id: STANDIN.creatorId }];
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [creatorLinks, creatorStatements, me, stats, rules, docs] = await Promise.all([
    listCreatorLinks(id),
    listCreatorStatements(id),
    getCreator(id),
    getCreatorStats(id),
    listCommissionRules(),
    listCreatorStatementDocs(id),
  ]);
  const rule = rules.find((x) => x.creator === me.name)!;
  const lastLocked = docs.find((d) => d.status === 'locked')!;
  return (
    <main className="o-appMain" id="main" tabIndex={-1}>
      <Dialogs ids={['invite-creators']}>
        <div className="t-app t-adminCreator">
          <div className="o-appCol">
            <a className="o-pageHead__back" href={ROUTES.adminCreators}>
              <Icon name="i-back" />
              Creators
            </a>
            <div className="o-pageHead">
              <h1 className="u-title">{me.name}</h1>
              <div className="o-pageHead__actions">
                <a className="a-button -secondary" href={ROUTES.adminCommissions}>
                  Edit commission rules
                </a>
                <DialogOpen dialog="invite-creators" className="a-button -primary">
                  Invite to campaign
                </DialogOpen>
              </div>
            </div>
            <div className="o-creatorDetail">
              {/* Kit card, live HTML */}
              <section className="m-creatorCard" aria-label="Profile">
                <div className="m-creatorCard__top">
                  <Img src={me.photo} alt="" className="m-creatorCard__photo" sizes="88px" />
                  <div>
                    <p className="m-creatorCard__name">{me.name}</p>
                    <p className="m-creatorCard__handle">{'@' + me.handle}</p>
                    <span className="a-status -final">Active</span>
                  </div>
                </div>
                <ul className="m-creatorCard__socials" aria-label="Social accounts">
                  {me.accounts.map((acc) => (
                    <li className="m-creatorCard__social" key={acc.platform}>
                      <span>{acc.platform + ', ' + acc.handle}</span>
                      <span className="m-creatorCard__count">{acc.followers}</span>
                    </li>
                  ))}
                </ul>
                <div className="m-statStrip">
                  <div className="m-statStrip__tile">
                    <p className="m-statStrip__label">Clicks, 30 days</p>
                    <p className="m-statStrip__value">{count(stats.clicks)}</p>
                  </div>
                  <div className="m-statStrip__tile">
                    <p className="m-statStrip__label">Final sales, 30 days</p>
                    <p className="m-statStrip__value a-amount">
                      <Money v={stats.finalSales} />
                    </p>
                  </div>
                  <div className="m-statStrip__tile">
                    <p className="m-statStrip__label">{'Earned, ' + stats.earnedMonth}</p>
                    <p className="m-statStrip__value a-amount -settling">
                      <Money v={stats.earned} />
                    </p>
                  </div>
                </div>
              </section>
              <div className="o-creatorDetail__main">
                <section aria-labelledby="links-title">
                  <div className="u-sectionHead -first">
                    <h2 id="links-title">Links</h2>
                  </div>
                  <QuietTable
                    data={creatorLinks}
                    label={me.name + "'s links"}
                    cols="Campaign:lead|Placement:text|Rate:num|Clicks:num|Link:link"
                  />
                </section>
                <section aria-labelledby="rules-title">
                  <div className="u-sectionHead">
                    <h2 id="rules-title">Commission rules</h2>
                    <a className="a-link" href={ROUTES.adminCommissions}>
                      Edit
                    </a>
                  </div>
                  <div className="m-card">
                    <dl className="m-kv -compact">
                      <div className="m-kv__row">
                        <dt>ManyChat</dt>
                        <dd>{rule.rates.mc + '%'}</dd>
                      </div>
                      <div className="m-kv__row">
                        <dt>Link-in-bio</dt>
                        <dd>{rule.rates.lib + '%'}</dd>
                      </div>
                      <div className="m-kv__row">
                        <dt>Facebook bio button</dt>
                        <dd>{rule.rates.fb + '%'}</dd>
                      </div>
                      <div className="m-kv__row">
                        <dt>Monthly retainer</dt>
                        <dd className="a-amount">
                          <Money v={rule.retainer} />
                        </dd>
                      </div>
                    </dl>
                  </div>
                </section>
                <section aria-labelledby="st-title">
                  <div className="u-sectionHead">
                    <h2 id="st-title">Statements</h2>
                  </div>
                  <QuietTable
                    data={creatorStatements}
                    label={me.name + "'s statements"}
                    links={monthName(lastLocked.month) + '>' + ROUTES.adminStatements + '/' + lastLocked.id}
                    settlerow="Status"
                    cols="Month:lead|Brand:text|Total:money|Status:pill|Status line:meta"
                  />
                </section>
              </div>
            </div>
          </div>
          <DialogInviteCreators />
        </div>
      </Dialogs>
    </main>
  );
}
