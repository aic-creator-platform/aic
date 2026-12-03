/* AIC Creator Platform: the creator card from the sign-in panel: Imani's portrait and her ManyChat link (static,
   aria-hidden by its parent). The creator, her live campaign and the example sale's link come from lib/data. */
import { Img } from '@/components/media/Img';
import { MidTrunc } from '@/components/ui/MidTrunc';
import { getCreator, getHomeShowcase, listCreatorLinkGroups } from '@/lib/data';
import { linkParts } from '@/lib/format';
import { PLACEMENT_NAME } from '@/lib/placements';
import { STANDIN } from '@/lib/routes';

export async function AuthCreatorCard({ cap = 'Invite accepted' }: { cap?: string }) {
  const [me, groups, show] = await Promise.all([
    getCreator(STANDIN.creatorId),
    listCreatorLinkGroups(STANDIN.creatorId),
    getHomeShowcase(),
  ]);
  const live = groups.find((g) => !g.ended)!;
  const link = live.links.find((l) => l.placement === show.sale.placement)!;
  const shown = linkParts(link.url);
  return (
    <div className="m-authCard u-onLight -creator">
      <p className="m-authCard__cap u-caps">{cap}</p>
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
  );
}
