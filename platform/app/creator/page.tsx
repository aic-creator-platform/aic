import type { Metadata } from 'next';
import { CopyLinkSheet } from '@/components/partials/CopyLinkSheet';
import { DialogOpen, Dialogs } from '@/components/ui/Dialogs';
import { Icon } from '@/components/ui/Icon';
import { Img } from '@/components/media/Img';
import { EarnTile } from '@/components/partials/EarnTile';
import { StatementSummary } from '@/components/partials/Statement';
import { Money } from '@/components/ui/Money';
import {
  getCreator,
  listCreatorInvites,
  listCreatorLinkGroups,
  listCreatorPlacementEarnings,
  listCreatorStatementDocs,
} from '@/lib/data';
import { count, moneyText } from '@/lib/format';
import { PLACEMENT_ICON, PLACEMENT_NAME } from '@/lib/placements';
import { ROUTES, STANDIN } from '@/lib/routes';

export async function generateMetadata(): Promise<Metadata> {
  const me = await getCreator(STANDIN.creatorId);
  return {
    title: 'Home, ' + me.name + ': AIC Creator Platform',
    description: "Your links, what you've earned, what is still settling, and your statements.",
    robots: { index: false },
  };
}

export default async function Page() {
  const id = STANDIN.creatorId;
  const [me, places, statements, invites, groups] = await Promise.all([
    getCreator(id),
    listCreatorPlacementEarnings(id),
    listCreatorStatementDocs(id),
    listCreatorInvites(id),
    listCreatorLinkGroups(id),
  ]);
  const live = groups.find((g) => !g.ended)!;
  const invite = invites[0];
  return (
    <main className="o-appMain" id="main" tabIndex={-1}>
      <Dialogs>
        <div className="t-app t-creator">
          <div className="o-appCol">
            {/* Welcome and the one primary action (Mercury 390 stack) */}
            <h1 className="u-title">{'Hi ' + me.firstName}</h1>
            <div className="o-creatorHead__acts">
              <DialogOpen dialog="copy-link" className="a-button -primary" aria-haspopup="dialog">
                <Icon name="i-copy" />
                Copy a link
              </DialogOpen>
              <a className="a-button -secondary" href={ROUTES.creatorLinks}>
                All links
              </a>
            </div>
            <div className="o-creatorGrid">
              <EarnTile />
              {/* By placement: amounts right-aligned, the settling part under each */}
              <section className="m-tile m-placeRows" aria-labelledby="pr-title">
                <div className="m-tile__head">
                  <h2 className="m-tile__title" id="pr-title">
                    By placement
                  </h2>
                  <small>Commission</small>
                </div>
                {places.map((p) => (
                  <div className="m-placeRows__row" key={p.placement}>
                    <span className="a-iconTile">
                      <Icon name={PLACEMENT_ICON[p.placement]} />
                    </span>
                    <p className="m-placeRows__what">
                      {PLACEMENT_NAME[p.placement]}
                      <small>{count(p.clicks) + ' clicks, ' + p.rate + '% commission'}</small>
                    </p>
                    <p className="m-placeRows__amt">
                      <span className="a-amount">
                        <Money v={p.commission} />
                      </span>
                      <small>
                        <span className="a-amount -settling">{moneyText(p.settling)}</span> settling
                      </small>
                    </p>
                  </div>
                ))}
                <p className="m-placeRows__foot">Each placement has its own commission rate.</p>
              </section>
              {/* Statements: settling, then locked with its refund adjustment */}
              <section className="m-tile m-statements" aria-labelledby="st-title">
                <div className="m-tile__head">
                  <h2 className="m-tile__title" id="st-title">
                    Statements
                  </h2>
                  <a className="a-link" href={ROUTES.creatorStatements}>
                    All statements
                  </a>
                </div>
                {statements.slice(0, 2).map((doc) => (
                  <a key={doc.id} className="m-statements__row" href={ROUTES.creatorStatements + '#' + doc.month}>
                    <StatementSummary doc={doc} />
                    <Icon name="i-chev-right" className="a-svg m-statements__chev" />
                  </a>
                ))}
              </section>
              {/* Campaign invite */}
              <section className="m-tile m-invite" aria-labelledby="inv-title">
                <Img src={invite.product} alt="" className="a-thumb" sizes="52px" />
                <p className="m-invite__what">
                  <span id="inv-title">{invite.brand + ' invited you'}</span>
                  <small>{invite.campaign + ', ' + invite.rates.manychat + '% on ManyChat'}</small>
                </p>
                <a className="a-button -secondary" href={ROUTES.invite + '#' + invite.campaignId}>
                  View<span className="sr-only">{' the ' + invite.brand + ' invite'}</span>
                </a>
              </section>
            </div>
          </div>
          {/* the Copy a link sheet sits inside the page wrapper so it keeps the app's button density */}
          <CopyLinkSheet
            sub={
              live.brand +
              ', ' +
              live.campaign +
              ' campaign. Each placement has its own link, so sales are counted where they came from.'
            }
            links={live.links}
          />
        </div>
      </Dialogs>
    </main>
  );
}
