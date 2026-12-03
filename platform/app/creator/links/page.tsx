import type { Metadata } from 'next';
import { EarnTile } from '@/components/partials/EarnTile';
import { LinkRow } from '@/components/partials/LinkRow';
import { getCreator, listCreatorLinkGroups } from '@/lib/data';
import { count } from '@/lib/format';
import { STANDIN } from '@/lib/routes';

export async function generateMetadata(): Promise<Metadata> {
  const me = await getCreator(STANDIN.creatorId);
  return {
    title: 'Links, ' + me.name + ': AIC Creator Platform',
    description: 'Your tracking links, one for each placement in each campaign.',
    robots: { index: false },
  };
}

export default async function Page() {
  const groups = await listCreatorLinkGroups(STANDIN.creatorId);
  return (
    <main className="o-appMain" id="main" tabIndex={-1}>
      <div className="t-app t-creator">
        <div className="o-appCol">
          <h1 className="u-title">Links</h1>
          <p className="o-pageHead__intro">
            One link for each placement in each campaign. Put each one only where it&apos;s named, so its sales are
            counted in the right place.
          </p>
          <div className="o-creatorPage">
            <div className="o-creatorPage__main">
              {groups.map((g) => {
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
                    key={g.campaignId}
                  >
                    <div className="m-linkGroup__head">
                      <h2 id={hid}>{g.campaign}</h2>
                      <p>{g.brand + (g.ended ? ', ended ' : ', ends ') + g.endsOn}</p>
                    </div>
                    <ul className="m-linkSheet__list -page">
                      {g.links.map((l) => (
                        <LinkRow
                          key={l.placement}
                          placement={l.placement}
                          url={l.url}
                          meta={count(l.clicks) + ' clicks, ' + l.rate + '%'}
                          srSuffix={', ' + g.campaign}
                        />
                      ))}
                    </ul>
                  </section>
                );
              })}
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
