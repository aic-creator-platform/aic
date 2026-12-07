import type { Metadata } from 'next';
import { Img } from '@/components/media/Img';
import { Icon } from '@/components/ui/Icon';
import { getCreator, listCreatorCampaigns } from '@/lib/data';
import { moneyText } from '@/lib/format';
import { creatorCampaignRoute } from '@/lib/routes';
import type { CreatorCampaign } from '@/lib/types';
import { requireArea } from '@/lib/server/viewer';

export async function generateMetadata(): Promise<Metadata> {
  const v = await requireArea('creator');
  const me = await getCreator(v.creatorId ?? '');
  return {
    title: 'Campaigns, ' + me.name + ': AIC Creator Platform',
    description: 'Your live, invited and ended campaigns: brief, dates, commission and links.',
    robots: { index: false },
  };
}

const GROUPS: [CreatorCampaign['status'], string][] = [
  ['live', 'Live'],
  ['invited', 'Invited'],
  ['ended', 'Ended'],
];

function sub(c: CreatorCampaign) {
  if (c.status === 'invited') return c.brand + ', starts ' + c.startsOn;
  if (c.status === 'ended') return c.brand + (c.endsOn ? ', ended ' + c.endsOn : ', ended');
  return c.brand + (c.endsOn ? ', ends ' + c.endsOn : '');
}

function line(c: CreatorCampaign) {
  if (c.status === 'invited') return c.rates.manychat + '% on ManyChat' + (c.retainer ? ', plus a retainer' : '');
  if (!c.perf) return '';
  return moneyText(c.perf.commission) + (c.status === 'ended' ? ' earned' : ' earned in 30 days');
}

export default async function Page() {
  const v = await requireArea('creator');
  const campaigns = await listCreatorCampaigns(v.creatorId ?? '');
  return (
    <main className="o-appMain" id="main" tabIndex={-1}>
      <div className="t-app t-creator">
        <div className="o-appCol">
          <h1 className="u-title">Campaigns</h1>
          <p className="o-pageHead__intro">
            Each campaign&apos;s brief, dates, commission and your links, in one place.
          </p>
          {campaigns.length === 0 && (
            <section className="o-campList" aria-labelledby="cl-none">
              <h2 className="o-campList__title" id="cl-none">
                No campaigns yet
              </h2>
              <p className="m-campNote">
                When a brand invites you to a campaign, it shows here with its brief and your commission.
              </p>
            </section>
          )}
          {GROUPS.map(([status, label]) => {
            const list = campaigns.filter((c) => c.status === status);
            if (!list.length) return null;
            return (
              <section className="o-campList" key={status} aria-labelledby={'cl-' + status}>
                <h2 className="o-campList__title" id={'cl-' + status}>
                  {label}
                </h2>
                <ul className="o-campList__grid">
                  {list.map((c) => (
                    <li key={c.id}>
                      <a
                        className={'m-tile m-campCard' + (c.status === 'ended' ? ' -ended' : '')}
                        href={creatorCampaignRoute(c.id)}
                      >
                        <Img src={c.product.src} alt="" className="a-thumb m-campCard__img" sizes="64px" />
                        <span className="m-campCard__what">
                          <span className="m-campCard__name">{c.name}</span>
                          <small>{sub(c)}</small>
                          <small className="m-campCard__line">{line(c)}</small>
                        </span>
                        <span
                          className={
                            'a-status ' +
                            (c.status === 'live' ? '-final' : c.status === 'invited' ? '-confirmed' : '-neutral')
                          }
                        >
                          {label === 'Invited' ? 'Invite' : label}
                        </span>
                        <Icon name="i-chev-right" className="a-svg m-campCard__chev" />
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      </div>
    </main>
  );
}
