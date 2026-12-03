/* AIC Creator Platform: the sign-in panel: the hero's creator card and a purchase window, static and aria-hidden.
   The example sale comes from getHomeShowcase (lib/data/public.ts), as on Home. */
import { Img } from '@/components/media/Img';
import { AuthCreatorCard } from '@/components/partials/AuthCreatorCard';
import { Money } from '@/components/ui/Money';
import { getHomeShowcase } from '@/lib/data';
import { PLACEMENT_NAME } from '@/lib/placements';

export async function AuthPanel() {
  const { sale } = await getHomeShowcase();
  return (
    <div className="o-auth__panel" aria-hidden="true">
      <AuthCreatorCard />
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
