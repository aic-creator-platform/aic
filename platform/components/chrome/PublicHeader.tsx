/* AIC Creator Platform: the public header and its 390 menu sheet. The menu's glimpse shows Home's example sale,
   passed in from getHomeShowcase (lib/data/public.ts). */
import { Img } from '@/components/media/Img';
import { Icon } from '@/components/ui/Icon';
import { Money } from '@/components/ui/Money';
import { PLACEMENT_NAME } from '@/lib/placements';
import type { HomeShowcase } from '@/lib/types';
import { Wordmark } from './ChromeParts';
import { MenuButton, MenuSheet, PublicMenu } from './PublicMenu';
import { Sprite } from './Sprite';

const SECTIONS: [string, string][] = [
  ['/#how-it-works', 'How it works'],
  ['/#for-brands', 'For brands'],
  ['/#for-creators', 'For creators'],
];

export function PublicHeader({ sale }: { sale: HomeShowcase['sale'] }) {
  return (
    <PublicMenu>
      <Sprite />
      <a className="a-skip" href="#main">
        Skip to content
      </a>
      <header className="o-siteHeader u-onNavy">
        <div className="o-siteHeader__row u-container">
          <Wordmark href="/" />
          <nav className="o-siteHeader__links" aria-label="Main">
            {SECTIONS.map(([href, label]) => (
              <a key={href} className="o-siteHeader__link" href={href}>
                {label}
              </a>
            ))}
          </nav>
          <div className="o-siteHeader__end">
            <a className="o-siteHeader__signIn" href="/sign-in">
              Sign in
            </a>
            <a className="a-button -primary o-siteHeader__cta" href="/request-access">
              Request access
              <Icon name="i-arrow" className="a-svg a-button__arrow" />
            </a>
            <MenuButton>
              <Icon name="i-menu" className="a-svg -open" />
              <Icon name="i-close" className="a-svg -close" />
            </MenuButton>
          </div>
        </div>
      </header>
      <MenuSheet>
        <nav className="m-menuSheet__list" aria-label="Menu">
          {[...SECTIONS, ['/apply', 'Apply as a creator'] as [string, string]].map(([href, label]) => (
            <a key={href} className="m-menuSheet__link" href={href}>
              {label}
              <Icon name="i-arrow" />
            </a>
          ))}
        </nav>
        <div className="m-menuSheet__glimpse" aria-hidden="true">
          <div className="m-heroWin u-onLight m-heroSale">
            <p className="m-heroWin__cap u-caps">Purchase attributed</p>
            <div className="m-heroSale__row">
              <Img src={sale.photo} alt="" className="a-thumb" sizes="44px" />
              <p className="m-heroSale__what">
                {sale.product}
                <small>{sale.units + ' units through ' + PLACEMENT_NAME[sale.placement]}</small>
              </p>
              <span className="m-heroSale__amt a-amount -settling">
                <Money v={sale.amount} />
              </span>
            </div>
            <div className="m-heroSale__foot">
              <span>{'Clicked ' + sale.clickedOn + ', day ' + sale.day + ' of 14'}</span>
            </div>
          </div>
        </div>
        <div className="m-menuSheet__actions">
          <a className="a-button -secondary -block" href="/sign-in">
            Sign in
          </a>
          <a className="a-button -primary -block" href="/request-access">
            Request access
            <Icon name="i-arrow" className="a-svg a-button__arrow" />
          </a>
        </div>
      </MenuSheet>
    </PublicMenu>
  );
}
