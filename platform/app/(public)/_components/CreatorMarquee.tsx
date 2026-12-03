'use client';
/* AIC Creator Platform: the creator proof strip, a slow pausable marquee (Kit, plus the reduced-motion stop Kit
   lacks). With motion allowed the list is followed by two aria-hidden copies of itself and drifts at 72px a
   second; it rests while pointed at, focused, scrolled away, in a hidden tab, or paused with its button. The drift
   is an animation, so it writes the track's transform through a ref on each frame instead of re-rendering. */
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Img } from '@/components/media/Img';
import { cx } from '@/lib/cx';
import { useMotionAllowed } from '@/lib/hooks/useMedia';
import type { FeaturedCreator } from '@/lib/types';

const SPEED = 72; /* px per second */

function Items({ people, copy }: { people: FeaturedCreator[]; copy?: number }) {
  return people.map((p) => (
    <li key={p.name + (copy ?? '')} className="m-proof" aria-hidden={copy ? 'true' : undefined}>
      <Img src={p.img} className="m-proof__photo" alt="" sizes="187px" />
      <p className="m-proof__name">{p.name}</p>
      <p className="m-proof__role">{p.role}</p>
    </li>
  ));
}

/** `foot`: what follows the pause button in its container (the creators' line and Apply button) */
export function CreatorMarquee({ people, foot }: { people: FeaturedCreator[]; foot: ReactNode }) {
  const motion = useMotionAllowed();
  const strip = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLUListElement>(null);
  const [hover, setHover] = useState(false);
  const [focused, setFocused] = useState(false);
  const [visible, setVisible] = useState(false);
  const [paused, setPaused] = useState(false);
  const [tabHidden, setTabHidden] = useState(false);
  const x = useRef(0);

  useEffect(() => {
    const el = strip.current;
    if (!motion || !el) return;
    if (!('IntersectionObserver' in window)) {
      const f = requestAnimationFrame(() => setVisible(true));
      return () => cancelAnimationFrame(f);
    }
    const io = new IntersectionObserver((entries) => setVisible(entries[0].isIntersecting));
    io.observe(el);
    const onVis = () => setTabHidden(document.hidden);
    document.addEventListener('visibilitychange', onVis);
    return () => {
      io.disconnect();
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [motion]);

  const running = motion && visible && !hover && !focused && !paused && !tabHidden;
  useEffect(() => {
    const t = track.current;
    if (!running || !t) return;
    let last = 0;
    let frame = 0;
    const width = () =>
      (t.children[people.length] as HTMLElement).offsetLeft - (t.children[0] as HTMLElement).offsetLeft;
    const step = (now: number) => {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;
      const w = width();
      x.current -= SPEED * dt;
      if (w && -x.current >= w) x.current += w;
      t.style.transform = 'translate3d(' + x.current.toFixed(2) + 'px,0,0)';
      frame = window.requestAnimationFrame(step);
    };
    frame = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(frame);
  }, [running, people.length]);

  const focusProps = { onFocus: () => setFocused(true), onBlur: () => setFocused(false) };
  return (
    <>
      <div
        ref={strip}
        className={cx('o-homeCreators__strip', motion && 'is-marquee')}
        onMouseEnter={() => setHover(true)}
        onMouseLeave={() => setHover(false)}
        {...focusProps}
      >
        <ul ref={track} className="o-homeCreators__track">
          <Items people={people} />
          {motion && <Items people={people} copy={1} />}
          {motion && <Items people={people} copy={2} />}
        </ul>
      </div>
      <div className="u-container">
        <div className="o-homeCreators__controls" hidden={!motion} {...focusProps}>
          <button
            className={cx('o-homeCreators__pause', paused && 'is-paused')}
            type="button"
            aria-label={paused ? 'Play the creator strip' : 'Pause the creator strip'}
            hidden={!motion}
            onClick={() => setPaused(!paused)}
          >
            <svg className="a-svg -pause" aria-hidden="true">
              <use href="#i-pause" />
            </svg>
            <svg className="a-svg -play" aria-hidden="true">
              <use href="#i-play" />
            </svg>
          </button>
        </div>
        {foot}
      </div>
    </>
  );
}
