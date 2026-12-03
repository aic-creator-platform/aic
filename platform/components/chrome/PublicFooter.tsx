/* AIC Creator Platform: the public footer: contact first, short columns, Back to top, the credit. */
import { Img } from '@/components/media/Img';

export function PublicFooter() {
  return (
    <footer className="o-siteFooter u-onNavy">
      <div className="o-siteFooter__photo" aria-hidden="true">
        <Img src="footer/phone-tripod-living-room.jpg" alt="" sizes="(max-width: 640px) 520vw, 100vw" />
      </div>
      <div className="u-container">
        <div className="o-siteFooter__top">
          {/* CLIENT COPY REQUIRED: AIC's contact email (and phone, if any) leads the footer once the client sends it */}
          <div className="o-siteFooter__contact">
            <div>
              <p className="o-siteFooter__label">Brands and agencies</p>
              <a className="o-siteFooter__big" href="/request-access">
                Request access
                <svg className="a-svg" aria-hidden="true">
                  <use href="#i-arrow" />
                </svg>
              </a>
            </div>
            <div>
              <p className="o-siteFooter__label">Creators</p>
              <a className="o-siteFooter__big" href="/apply">
                Apply as a creator
                <svg className="a-svg" aria-hidden="true">
                  <use href="#i-arrow" />
                </svg>
              </a>
            </div>
          </div>
          <nav className="o-siteFooter__cols" aria-label="More pages">
            <div>
              <p className="o-siteFooter__head">Product</p>
              <ul className="o-siteFooter__links">
                <li>
                  {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- plain anchor on purpose: every route loads in full (Home's load sequence runs from the head script) */}
                  <a className="o-siteFooter__link" href="/#how-it-works">
                    How it works
                  </a>
                </li>
                <li>
                  {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- plain anchor on purpose: every route loads in full (Home's load sequence runs from the head script) */}
                  <a className="o-siteFooter__link" href="/#for-brands">
                    For brands
                  </a>
                </li>
                <li>
                  {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- plain anchor on purpose: every route loads in full (Home's load sequence runs from the head script) */}
                  <a className="o-siteFooter__link" href="/#for-creators">
                    For creators
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <p className="o-siteFooter__head">Account</p>
              <ul className="o-siteFooter__links">
                <li>
                  <a className="o-siteFooter__link" href="/sign-in">
                    Sign in
                  </a>
                </li>
                <li>
                  <a className="o-siteFooter__link" href="/forgot-password">
                    Forgot password
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <p className="o-siteFooter__head">Legal</p>
              <ul className="o-siteFooter__links">
                <li>
                  <a className="o-siteFooter__link" href="/terms">
                    Terms of use
                  </a>
                </li>
                <li>
                  <a className="o-siteFooter__link" href="/privacy">
                    Privacy
                  </a>
                </li>
              </ul>
            </div>
          </nav>
        </div>
        <div className="o-siteFooter__mid">
          <div>
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- plain anchor on purpose: every route loads in full (Home's load sequence runs from the head script) */}
            <a className="a-wordmark o-siteFooter__brand" href="/">
              {/* eslint-disable-next-line @next/next/no-img-element -- a fixed-size mark or avatar with its own srcset; images are unoptimized (next.config.ts) */}
              <img
                className="a-wordmark__mark"
                src="/brand/aic-mark-64.webp"
                srcSet="/brand/aic-mark-64.webp 1x, /brand/aic-mark-128.webp 2x, /brand/aic-mark-256.webp 3x"
                width="64"
                height="64"
                alt=""
                loading="lazy"
                decoding="async"
              />
              <span className="a-wordmark__name">AIC</span>
            </a>
            <p className="o-siteFooter__line">
              AIC Creator Platform, from AI Creator Accelerator. Creator attribution for Amazon brands, tracked from the
              link to the monthly statement.
            </p>
          </div>
          <a className="o-siteFooter__toTop" href="#main">
            Back to top
            <svg className="a-svg" aria-hidden="true">
              <use href="#i-arrow" />
            </svg>
          </a>
        </div>
        <div className="o-siteFooter__bottom">
          <p>© 2026 AIC</p>
          <p className="o-siteFooter__credit">
            {'Created with love by '}
            <a href="https://digitalheroesstore.com" target="_blank" rel="noopener">
              Digital Heroes<span className="sr-only"> (opens in a new tab)</span>
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
