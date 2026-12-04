/* AIC Creator Platform: for creators: Kit's proof strip (stock portraits and stand-in names, swap list). */
import { Reveal } from '@/components/ui/Reveal';
import { CreatorMarquee } from './CreatorMarquee';
import type { HomeData } from './homeData';

export function ForCreators({ d }: { d: HomeData }) {
  return (
    <section className="o-homeCreators" id="for-creators" aria-labelledby="cr-title">
      <div className="u-container o-homeCreators__head">
        <Reveal as="h2" rows className="u-h2" id="cr-title">
          <span className="u-h2__row -light">
            <span className="u-h2__in">Every sale from your links,</span>
          </span>{' '}
          <span className="u-h2__row -stress">
            <span className="u-h2__in">and what it earns you</span>
          </span>
        </Reveal>
      </div>
      <CreatorMarquee
        people={d.people}
        foot={
          <Reveal className="o-homeCreators__foot">
            <a className="a-button -ghostOnDark" href="/apply">
              Apply as a creator
            </a>
          </Reveal>
        }
      />
    </section>
  );
}
