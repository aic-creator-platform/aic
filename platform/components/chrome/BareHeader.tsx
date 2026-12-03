/* AIC Creator Platform: the bare chrome (sign in, onboarding): skip link and a quiet bar with the wordmark. */
import { Wordmark } from './ChromeParts';
import { Sprite } from './Sprite';

export function BareHeader() {
  return (
    <>
      <Sprite />
      <a className="a-skip" href="#main">
        Skip to content
      </a>
      <header className="o-bareTop u-onNavy">
        <Wordmark href="/" />
      </header>
    </>
  );
}
