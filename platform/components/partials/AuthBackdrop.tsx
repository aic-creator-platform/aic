/* AIC Creator Platform: the sign-in backdrop (7 Dec, Varun: "the sign in is just too plain"; bring back the design
   that stood at the right, as a background to the form). The hero's creator card and a purchase window float behind
   the card, under a glow of the logo's blue. Static and aria-hidden. The creator, her live campaign and the example
   sale come from lib/data, as on Home. */
import { Img } from '@/components/media/Img';
import { MidTrunc } from '@/components/ui/MidTrunc';
import { Money } from '@/components/ui/Money';
import { getCreator, getHomeShowcase, listCreatorLinkGroups } from '@/lib/data';
import { linkParts } from '@/lib/format';
import { PLACEMENT_NAME } from '@/lib/placements';
import { STANDIN } from '@/lib/routes';

export async function AuthBackdrop() {
  const [me, groups, show] = await Promise.all([
    getCreator(STANDIN.creatorId),
    listCreatorLinkGroups(STANDIN.creatorId),
    getHomeShowcase(),
  ]);
  const live = groups.find((g) => !g.ended)!;
  const link = live.links.find((l) => l.placement === show.sale.placement)!;
  const shown = linkParts(link.url);
  const sale = show.sale;
  return (
    <div className="o-authBackdrop" aria-hidden="true">
      <div className="m-authCard u-onLight -creator">
        <p className="m-authCard__cap u-caps">Invite accepted</p>
        <div className="m-authCard__who">
          <Img src="creators/creator-gimbal-grey.jpg" alt="" className="m-authCard__photo" sizes="88px" />
          <div>
            <p className="m-authCard__name">{me.name}</p>
            <p className="m-authCard__handle">
              {'@' + me.handle}
              <span className="m-creatorCard__count">{me.accounts[0].followers}</span>
            </p>
            <span className="a-status -confirmed">{'Joined ' + live.campaign}</span>
          </div>
        </div>
        <p className="m-authCard__label">
          <span>{PLACEMENT_NAME[link.placement] + ' link, ' + live.brand}</span>
          <span>{link.rate + '%'}</span>
        </p>
        <div className="m-authCard__field">
          <MidTrunc className="m-authCard__url" start={shown.start} end={shown.end} />
          <span className="m-authCard__copy">
            <svg className="a-svg">
              <use href="#i-copy" />
            </svg>
            Copy
          </span>
        </div>
      </div>
      <div className="m-authCard u-onLight -sale">
        <p className="m-authCard__cap u-caps">Purchase attributed</p>
        <div className="m-authCard__row">
          <Img src={sale.photo} alt="" className="a-thumb" sizes="44px" />
          <p className="m-authCard__what">
            {sale.product}
            <small>{sale.units + ' units through ' + PLACEMENT_NAME[sale.placement]}</small>
          </p>
          <span className="m-authCard__amt a-amount -settling">
            <Money v={sale.amount} />
          </span>
        </div>
        <p className="m-authCard__foot">
          <span className="a-status -settling">Settling</span>
          <span>{'Clicked ' + sale.clickedOn + ', day ' + sale.day + ' of 14'}</span>
        </p>
      </div>
    </div>
  );
}
