/* AIC Creator Platform: the Request access band (Varun's centred band, the full AIC lockup above the heading). */
import { Icon } from '@/components/ui/Icon';
import { Reveal } from '@/components/ui/Reveal';

export function AskBand() {
  return (
    <section className="o-homeAsk" aria-labelledby="ask-title">
      {/* the one full-lockup moment on the public site (spec 3b, rebrand decision 1), on --c-night so no box edge shows */}
      <picture>
        <source
          type="image/webp"
          srcSet="/brand/aic-lockup-320.webp 320w, /brand/aic-lockup-600.webp 600w, /brand/aic-lockup-1200.webp 1200w"
          sizes="240px"
        />
        <img
          className="o-homeAsk__lockup"
          src="/brand/aic-lockup-600.png"
          width="600"
          height="523"
          alt="AI Creator Accelerator"
          loading="lazy"
          decoding="async"
        />
      </picture>
      <div className="u-container">
        <Reveal as="h2" rows className="u-h2" id="ask-title">
          <span className="u-h2__row -light">
            <span className="u-h2__in">Creators selling your products</span>
          </span>{' '}
          <span className="u-h2__row -stress">
            <span className="u-h2__in">on Amazon?</span>
          </span>
        </Reveal>
        <a className="a-button -onDark o-homeAsk__cta" href="/request-access">
          Request access
          <Icon name="i-arrow" className="a-svg a-button__arrow" />
        </a>
      </div>
    </section>
  );
}
