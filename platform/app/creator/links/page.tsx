import type { Metadata } from 'next';
import { EarnTile } from '@/components/partials/EarnTile';
import { LinkRow } from '@/components/partials/LinkRow';
import { getCreator, listCreatorLinkGroups, type CreatorLinkGroupView } from '@/lib/data';
import { count } from '@/lib/format';
import { creatorCampaignRoute } from '@/lib/routes';
import { requireArea } from '@/lib/server/viewer';

export async function generateMetadata(): Promise<Metadata> {
  const v = await requireArea('creator');
  const me = await getCreator(v.creatorId ?? '');
  return {
    title: 'Links, ' + me.name + ': AIC Creator Platform',
    description: 'Your tracking links, one for each placement in each campaign.',
    robots: { index: false },
  };
}

/* Amazon masks a link with fewer than 10 lifetime clicks: its figures read zero until it passes 10 */
const MASKED = 'Under 10 clicks: Amazon shows figures from 10 clicks';

function meta(g: CreatorLinkGroupView, l: CreatorLinkGroupView['links'][number]): string {
  if (g.ended) return l.rate + '%, no longer earning';
  if (l.masked) return MASKED + ', ' + l.rate + '%';
  return count(l.clicks) + ' clicks in 30 days, ' + l.rate + '%';
}

function Group({ g }: { g: CreatorLinkGroupView }) {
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
        <p>{g.brand + (g.endsOn ? (g.ended ? ', ended ' : ', ends ') + g.endsOn : '')}</p>
      </div>
      {g.waiting && <p className="m-campNote">{g.waiting}</p>}
      <ul className="m-linkSheet__list -page">
        {g.links.map((l) => (
          <LinkRow
            key={l.placement}
            placement={l.placement}
            url={l.url}
            meta={meta(g, l)}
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
  const v = await requireArea('creator');
  const groups = await listCreatorLinkGroups(v.creatorId ?? '');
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
              {groups.length === 0 && (
                <section className="m-tile m-linkGroup" aria-labelledby="lg-none">
                  <div className="m-linkGroup__head">
                    <h2 id="lg-none">No links yet</h2>
                  </div>
                  <p className="m-campNote">
                    Join a campaign and you get one link for each placement you use. They show here.
                  </p>
                </section>
              )}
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
