'use client';
/* AIC Creator Platform: white-label. The preview follows the fields as you type (the name, the short name in the
   tile, and the main and accent colours as --wl-main and --wl-accent). */
import { useState, type CSSProperties, type ReactNode } from 'react';
import { SaveButton } from '@/components/ui/SaveButton';
import { saveWhiteLabel } from '@/lib/actions/forms';
import type { PlatformSettings } from '@/lib/types';

const MARK_SRCSET = '/brand/aic-mark-64.webp 1x, /brand/aic-mark-128.webp 2x, /brand/aic-mark-256.webp 3x';

export function WhiteLabel({ wl, figure }: { wl: PlatformSettings['whiteLabel']; figure: ReactNode }) {
  const [name, setName] = useState(wl.productName);
  const [short, setShort] = useState(wl.shortName);
  /* a colour shows as typed (upper case) once it has been changed */
  const [main, setMain] = useState<string | null>(null);
  const [accent, setAccent] = useState<string | null>(null);
  const style = {
    ...(main ? { '--wl-main': main } : {}),
    ...(accent ? { '--wl-accent': accent } : {}),
  } as CSSProperties;
  return (
    <div className="o-wl o-settings__section">
      <div>
        <div className="a-field">
          <label className="a-field__label" htmlFor="wl-name">
            Product name
          </label>
          <input className="a-input" id="wl-name" type="text" value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="a-field">
          <label className="a-field__label" htmlFor="wl-short">
            Short name
          </label>
          <input
            className="a-input"
            id="wl-short"
            type="text"
            value={short}
            onChange={(e) => setShort(e.target.value)}
          />
        </div>
        <div className="a-field">
          <p className="a-field__label">Logo</p>
          <div className="o-wl__logo">
            <span className="o-wl__logoFile">
              {/* eslint-disable-next-line @next/next/no-img-element -- a fixed-size mark or avatar with its own srcset; images are unoptimized (next.config.ts) */}
              <img
                className="a-mark"
                src="/brand/aic-mark-64.webp"
                srcSet={MARK_SRCSET}
                width="64"
                height="64"
                alt=""
                decoding="async"
              />
              {wl.logoFile}
            </span>
          </div>
        </div>
        <div className="m-fieldRow">
          <div className="a-field">
            <label className="a-field__label" htmlFor="wl-main">
              Main colour
            </label>
            <span className="o-wl__colour">
              <input type="color" id="wl-main" value={main ?? wl.main} onChange={(e) => setMain(e.target.value)} />
              <span>{main ? main.toUpperCase() : wl.main}</span>
            </span>
          </div>
          <div className="a-field">
            <label className="a-field__label" htmlFor="wl-acc">
              Accent colour
            </label>
            <span className="o-wl__colour">
              <input type="color" id="wl-acc" value={accent ?? wl.accent} onChange={(e) => setAccent(e.target.value)} />
              <span>{accent ? accent.toUpperCase() : wl.accent}</span>
            </span>
          </div>
        </div>
        <div className="m-card__actions">
          <SaveButton className="a-button -primary" action={saveWhiteLabel}>
            Save
          </SaveButton>
        </div>
      </div>
      <figure className="o-wl__preview" aria-label="Preview">
        <figcaption className="a-field__label">Preview</figcaption>
        <div className="o-wl__app" aria-hidden="true" style={main || accent ? style : undefined}>
          <div className="o-wl__side">
            <p className="o-wl__ws">
              <span className="o-wl__tile">{short}</span>
              <span className="o-wl__wsName">{name}</span>
            </p>
            <span className="o-wl__nav is-on">Overview</span>
            <span className="o-wl__nav">Campaigns</span>
            <span className="o-wl__nav">Creators</span>
          </div>
          <div className="o-wl__main">
            <p className="o-wl__label">Final sales from creators</p>
            <p className="o-wl__fig">{figure}</p>
            <span className="o-wl__btn">Share report</span>
            <span className="o-wl__live">
              <i />
              Amazon Ads connected
            </span>
          </div>
        </div>
      </figure>
    </div>
  );
}
