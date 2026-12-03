/* AIC Creator Platform: how attribution works: one sale in four real UI crops (Ramp's track, never icon cards). */
import { Img } from '@/components/media/Img';
import { LineChart } from '@/components/ui/LineChart';
import { MidTrunc } from '@/components/ui/MidTrunc';
import { Money } from '@/components/ui/Money';
import { Reveal } from '@/components/ui/Reveal';
import { count, moneyText, monthOnly } from '@/lib/format';
import type { HomeData } from './homeData';

export function HowItWorks({ d }: { d: HomeData }) {
  return (
    <section className="o-homeHow u-onLight" id="how-it-works" aria-labelledby="how-title">
      <div className="u-container">
        <Reveal as="h2" rows className="u-h2" id="how-title">
          <span className="u-h2__row -light">
            <span className="u-h2__in">Follow one sale</span>
          </span>{' '}
          <span className="u-h2__row -stress">
            <span className="u-h2__in">from link to statement</span>
          </span>
        </Reveal>
        <Reveal as="p" className="u-lead o-homeHow__intro">
          Here is one sale from a ManyChat link, start to finish. The same four steps run for every creator, campaign
          and placement.
        </Reveal>
        <Reveal as="ol" className="o-homeHow__track">
          <li className="m-howStep -s1">
            <div className="m-howStep__copy">
              <h3 className="m-howStep__title">Copy the link</h3>
              <p className="m-howStep__text">
                Each creator gets their own tracking link for each placement: ManyChat, a Facebook bio button and
                link-in-bio. Every link is a unique Amazon Attribution tag for that creator, brand, campaign and
                placement.
              </p>
            </div>
            <div className="m-howStep__crop" aria-hidden="true">
              <p className="m-howStep__cap u-caps">{d.place + ' link'}</p>
              <p className="m-howStep__sub">{d.live.brand + ', ' + d.live.campaign}</p>
              <div className="m-howStep__field">
                <MidTrunc className="m-howStep__url" start={d.shown.start} end={d.shown.end} />
                <span className="m-heroCopy m-howStep__copyBtn">
                  <span className="m-heroCopy__label -copy">
                    <svg className="a-svg">
                      <use href="#i-copy" />
                    </svg>
                    Copy
                  </span>
                  <span className="m-heroCopy__label -done">
                    <svg className="a-svg">
                      <use href="#i-check" />
                    </svg>
                    Copied
                  </span>
                </span>
              </div>
              <div className="m-howStep__links">
                <div className="m-howStep__linkRow">
                  <span className="a-iconTile">
                    <svg className="a-svg">
                      <use href="#i-bio" />
                    </svg>
                  </span>
                  <span>
                    Link-in-bio
                    <MidTrunc
                      as="small"
                      start="amazon.com/dp/B0D7K2QW4L?maas=maas_adg_api_588124019_static"
                      end="_9_131"
                    />
                  </span>
                </div>
                <div className="m-howStep__linkRow">
                  <span className="a-iconTile">
                    <svg className="a-svg">
                      <use href="#i-tap" />
                    </svg>
                  </span>
                  <span>
                    Facebook bio button
                    <MidTrunc
                      as="small"
                      start="amazon.com/dp/B0D7K2QW4L?maas=maas_adg_api_588124019_static"
                      end="_9_133"
                    />
                  </span>
                </div>
              </div>
            </div>
          </li>
          <li className="m-howStep -s2">
            <div className="m-howStep__copy">
              <h3 className="m-howStep__title">A shopper taps it</h3>
              <p className="m-howStep__text">
                The link opens the product on Amazon. The click is counted, then the detail page views and add-to-carts
                that follow.
              </p>
            </div>
            <div className="m-howStep__crop" aria-hidden="true">
              <p className="m-howStep__cap u-caps">{'Clicks, ' + d.place}</p>
              <p className="m-howStep__big a-amount">{count(d.saleLink.clicks)}</p>
              <p className="m-howStep__sub">Counted at the click</p>
              <LineChart className="m-howStep__chart" id="hw" values={d.series.clicks} top={4} stretch />
            </div>
          </li>
          <li className="m-howStep -s3">
            <div className="m-howStep__copy">
              <h3 className="m-howStep__title">Amazon reports the sale</h3>
              <p className="m-howStep__text">
                When the shopper buys, the purchase, units and sales sync back from Amazon against that creator&apos;s
                link. The amount shows as settling until its 14 day window closes.
              </p>
            </div>
            <div className="m-howStep__crop" aria-hidden="true">
              <p className="m-howStep__cap u-caps">Purchase attributed</p>
              <p className="m-howStep__sub">{d.place + ' link, ' + d.live.brand}</p>
              <div className="m-howStep__row">
                <Img src={d.show.sale.photo} alt="" className="m-howStep__photo" sizes="88px" />
                <p className="m-howStep__what">
                  {d.show.sale.product + ', ' + d.show.sale.units + ' units'}
                  <span className="m-howStep__amt a-amount -settling">
                    <Money v={d.show.sale.amount} />
                  </span>
                </p>
              </div>
              <div className="m-howStep__foot">
                <span className="a-status -settling">Settling</span>
                <span>{'Day ' + d.show.sale.day + ' of 14'}</span>
              </div>
            </div>
          </li>
          <li className="m-howStep -s4">
            <div className="m-howStep__copy">
              <h3 className="m-howStep__title">The creator earns</h3>
              <p className="m-howStep__text">
                Commission is worked out at that creator&apos;s rate for the placement, plus any monthly retainer.
                Amazon Attribution doesn&apos;t report returns, so refunds go on the creator&apos;s statement as
                adjustments.
              </p>
            </div>
            <div className="m-howStep__crop" aria-hidden="true">
              <p className="m-howStep__cap u-caps">{'Commission, ' + d.place}</p>
              <p className="m-howStep__line">
                <span>{d.ofSale}</span>
                <span className="a-amount -settling">
                  <Money v={d.saleCommission} />
                </span>
              </p>
              <p className="m-howStep__stmt">
                <span>{monthOnly(d.nov.month) + ' statement'}</span>
                <span className="a-status -settling">Settling</span>
              </p>
              <p className="m-howStep__stmtLine">
                <span>
                  {'Commission, ' + d.place}
                  <small>{d.novLine.rate + '% of ' + moneyText(d.novLine.base)}</small>
                </span>
                <span className="a-amount -settling">
                  <Money v={d.novLine.amount} />
                </span>
              </p>
              <p className="m-howStep__stmtLine">
                <span>{'Retainer, ' + monthOnly(d.nov.month)}</span>
                <span className="a-amount">
                  <Money v={d.nov.retainer!} />
                </span>
              </p>
            </div>
          </li>
        </Reveal>
      </div>
    </section>
  );
}
