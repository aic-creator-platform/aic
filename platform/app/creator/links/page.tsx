import type { Metadata } from 'next';
import { EarnTile } from '@/components/partials/EarnTile';
import { LinkRow } from '@/components/partials/LinkRow';
import { getCreator, listCreatorLinkGroups } from '@/lib/data';
import { count } from '@/lib/format';
import { STANDIN, creatorCampaignRoute } from '@/lib/routes';
import type { CreatorLinkGroup } from '@/lib/types';

export async function generateMetadata(): Promise<Metadata> {
  const me = await getCreator(STANDIN.creatorId);
  return {
    title: 'Links, ' + me.name + ': AIC Creator Platform',
    description: 'Your tracking links, one for each placement in each campaign.',
    robots: { index: false },
  };
}

function Group({ g }: { g: CreatorLinkGroup }) {
  const hid =
    'lg-' +
    g.campaignId
      .split('-')
      .map((w) => w[0])
      .join('');
  return (
    <section
      className={g.ended ? 'm-tile m-linkGroup -ended' : 'm-tile m-linkGroup'}
      id={g.campaignId}
      aria-labelledby={hid}
    >
      <div className="m-linkGroup__head">
        <h2 id={hid}>
          <a className="m-linkGroup__camp" href={creatorCampaignRoute(g.campaignId)}>
            {g.campaign}
          </a>
        </h2>
        <p>{g.brand + (g.ended ? ', ended ' : ', ends ') + g.endsOn}</p>
      </div>
      <ul className="m-linkSheet__list -page">
        {g.links.map((l) => (
          <LinkRow
            key={l.placement}
            placement={l.placement}
            url={l.url}
            meta={g.ended ? l.rate + '%, no longer earning' : count(l.clicks) + ' clicks in 30 days, ' + l.rate + '%'}
            srSuffix={', ' + g.campaign}
            share={!g.ended}
            full
          />
        ))}
      </ul>
    </section>
  );
}

export default async function Page() {
  const groups = await listCreatorLinkGroups(STANDIN.creatorId);
  const live = groups.filter((g) => !g.ended);
  const ended = groups.filter((g) => g.ended);
  return (
    <main className="o-appMain" id="main" tabIndex={-1}>
      <div className="t-app t-creator">
        <div className="o-appCol">
          <h1 className="u-title">Links</h1>
          <p className="o-pageHead__intro">
            One link for each placement in each campaign. Put each one only where it&apos;s named, so its sales are
            counted in the right place. Tap a link to see all of it.
          </p>
          <div className="o-creatorPage">
            <div className="o-creatorPage__main">
              {live.map((g) => (
                <Group key={g.campaignId} g={g} />
              ))}
              {ended.length > 0 && (
                <details className="m-endedLinks">
                  <summary className="m-endedLinks__sum">
                    <span>Ended</span>
                    <small>{ended.map((g) => g.campaign).join(', ')}</small>
                  </summary>
                  {ended.map((g) => (
                    <Group key={g.campaignId} g={g} />
                  ))}
                </details>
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
