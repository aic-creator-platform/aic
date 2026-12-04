import type { Metadata } from 'next';
import { Img } from '@/components/media/Img';
import { Icon } from '@/components/ui/Icon';
import { StepButton, StepView, Steps } from '@/components/ui/Steps';
import { ToastButton } from '@/components/ui/ToastButton';
import { acceptInvite } from '@/lib/actions/forms';
import { getCampaignBrief, getCampaignInvite } from '@/lib/data';
import { Money } from '@/components/ui/Money';
import { PLACEMENT_ICON, PLACEMENT_NAME } from '@/lib/placements';
import { ROUTES } from '@/lib/routes';
import type { PlacementKind } from '@/lib/types';

/* the static front end showed one stand-in invite; stage 13 reads the invite token from the URL */
const INVITE = 'spring-reset';

export async function generateMetadata(): Promise<Metadata> {
  const inv = await getCampaignInvite(INVITE);
  return {
    title: inv.brand + ' invited you to ' + inv.campaign + ': AIC',
    description: 'Accept to get your tracking links for ManyChat, your Facebook bio button and link-in-bio.',
    robots: { index: false },
  };
}

const ORDER: PlacementKind[] = ['manychat', 'link-in-bio', 'facebook-bio-button'];

export default async function Page() {
  const [inv, brief] = await Promise.all([getCampaignInvite(INVITE), getCampaignBrief(INVITE)]);
  return (
    <main className="o-appMain -bare" id="main" tabIndex={-1}>
      <div className="t-invite u-onNavy">
        <div className="o-invite">
          <article className="m-inviteCard u-onLight" id={inv.campaignId} aria-labelledby="inv-title">
            <Steps initial="invite" fromUrl={[{ param: 'closed', step: 'closed' }]}>
              <StepView step="invite">
                <Img
                  src={inv.product}
                  alt={inv.productAlt}
                  className="m-inviteCard__photo"
                  sizes="(max-width: 640px) 100vw, 560px"
                />
                <div className="m-inviteCard__body">
                  <p className="m-inviteCard__for">{'For ' + inv.forName + ', @' + inv.forHandle}</p>
                  <p className="m-inviteCard__brand">{inv.brand}</p>
                  <h1 className="m-inviteCard__title" id="inv-title">
                    {inv.campaign}
                  </h1>
                  <p className="m-inviteCard__text">
                    {inv.brand +
                      ' would like you on their ' +
                      inv.campaign +
                      ' campaign. Accept, and you get a tracking link for each placement you use.'}
                  </p>
                  {brief && (
                    <>
                      <dl className="m-inviteFacts">
                        <div>
                          <dt>Dates</dt>
                          <dd>{brief.startsOn + ' to ' + brief.endsOn}</dd>
                        </div>
                        <div>
                          <dt>Product</dt>
                          <dd>{brief.product.name}</dd>
                        </div>
                      </dl>
                      <p className="m-inviteCard__sub">The brief</p>
                      <p className="m-inviteCard__text">{brief.brief}</p>
                      <p className="m-inviteCard__sub">What to post</p>
                      <ul className="m-inviteList">
                        {brief.deliverables.map((d) => (
                          <li key={d}>{d}</li>
                        ))}
                      </ul>
                    </>
                  )}
                  <p className="m-inviteCard__sub">Your commission</p>
                  <dl className="m-inviteCard__rates">
                    {ORDER.map((k) => (
                      <div key={k}>
                        <dt>
                          <span className="a-iconTile -sm">
                            <Icon name={PLACEMENT_ICON[k]} />
                          </span>
                          {PLACEMENT_NAME[k]}
                        </dt>
                        <dd>{inv.rates[k] + '%'}</dd>
                      </div>
                    ))}
                  </dl>
                  <dl className="m-inviteCard__rates m-inviteRetainer">
                    <div>
                      <dt>Monthly retainer</dt>
                      <dd>{brief?.retainer ? <Money v={brief.retainer} /> : 'None'}</dd>
                    </div>
                  </dl>
                  <p className="u-note">
                    {'A share of the sales each link brings in' +
                      (brief?.retainer ? ', plus the retainer each month.' : '.')}
                  </p>
                  <p className="u-note m-inviteCard__note">
                    Attribution data uses a 14 day window, so sales figures keep updating for two weeks after each
                    click.
                  </p>
                </div>
                <div className="m-inviteCard__acts">
                  <ToastButton className="a-button -secondary" message="Invite saved. It stays on your Home screen.">
                    Not now
                  </ToastButton>
                  <StepButton className="a-button -primary" next="accepted" action={acceptInvite}>
                    Accept invite
                  </StepButton>
                </div>
              </StepView>
              <StepView className="m-inviteCard__body" step="accepted">
                <h2 className="m-inviteCard__title" tabIndex={-1}>
                  You&apos;re in
                </h2>
                <p className="m-inviteCard__text">{'Your ' + inv.campaign + ' links are ready.'}</p>
                <a className="a-button -primary" href={ROUTES.creatorLinks}>
                  See your links
                  <Icon name="i-arrow" className="a-svg a-button__arrow" />
                </a>
              </StepView>
              <StepView className="m-inviteCard__body" step="closed">
                <h2 className="m-inviteCard__title" tabIndex={-1}>
                  This invite is no longer open
                </h2>
                <p className="m-inviteCard__text">
                  It may have been accepted already, or withdrawn. Sign in to see your campaigns.
                </p>
                <a className="a-button -primary" href="/sign-in">
                  Sign in
                </a>
              </StepView>
            </Steps>
          </article>
        </div>
      </div>
    </main>
  );
}
