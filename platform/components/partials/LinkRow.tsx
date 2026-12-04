'use client';
/* AIC Creator Platform: one tracking link to copy (m-linkRow), in the Copy a link sheet, on /creator/links and at
   the end of creator onboarding. `announce` speaks the copy in the owner's own live line instead of the toast. */
import { useState } from 'react';
import { useToast } from '@/components/providers/ToastProvider';
import { CopyButton } from '@/components/ui/CopyButton';
import { Icon } from '@/components/ui/Icon';
import { MidTrunc } from '@/components/ui/MidTrunc';
import { copyText } from '@/lib/client/files';
import { linkParts } from '@/lib/format';
import { PLACEMENT_ICON, PLACEMENT_NAME } from '@/lib/placements';
import type { PlacementKind } from '@/lib/types';

export function LinkRow({
  placement,
  url,
  meta,
  srSuffix = '',
  hidden,
  announce,
  share = false,
  full = false,
}: {
  placement: PlacementKind;
  url: string;
  meta?: string;
  srSuffix?: string;
  hidden?: boolean;
  announce?: (message: string) => void;
  /** a Share button (the phone's share sheet, or copy where there is none) */
  share?: boolean;
  /** the full URL on hover (title) and on tap (the URL opens out to its full length) */
  full?: boolean;
}) {
  const name = PLACEMENT_NAME[placement];
  const shown = linkParts(url);
  const [open, setOpen] = useState(false);
  const toast = useToast();
  const say = announce ?? toast;
  const onShare = async () => {
    const nav = navigator as Navigator & { share?: (d: ShareData) => Promise<void> };
    if (nav.share) {
      try {
        await nav.share({ title: name + ' link', url });
        return;
      } catch (e) {
        if ((e as Error).name === 'AbortError') return;
      }
    }
    say((await copyText(url)) ? name + ' link copied' : "That didn't copy. Select the link and copy it yourself.");
  };
  return (
    <li className="m-linkRow" hidden={hidden}>
      <span className="a-iconTile">
        <Icon name={PLACEMENT_ICON[placement]} />
      </span>
      <div className="m-linkRow__main">
        <p className="m-linkRow__name">
          {name}
          {meta !== undefined && <small>{meta}</small>}
        </p>
        {full ? (
          <button
            type="button"
            className={'m-linkRow__urlBtn' + (open ? ' is-open' : '')}
            title={url}
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? (
              <span className="m-linkRow__url -full">{url}</span>
            ) : (
              <MidTrunc as="span" className="m-linkRow__url" start={shown.start} end={shown.end} />
            )}
            <span className="sr-only">{open ? ', tap to shorten' : ', show the full link'}</span>
          </button>
        ) : (
          <MidTrunc as="p" className="m-linkRow__url" start={shown.start} end={shown.end} />
        )}
      </div>
      <CopyButton className="a-button -secondary m-linkRow__copy" text={url} name={name} announce={announce}>
        {(copied) => (
          <>
            <Icon name="i-copy" className="a-svg a-button__ico -copy" />
            <Icon name="i-check" className="a-svg a-button__ico -done" />
            <span>{copied ? 'Copied' : 'Copy'}</span>
            <span className="sr-only">{' ' + name + ' link' + srSuffix}</span>
          </>
        )}
      </CopyButton>
      {share && (
        <button type="button" className="a-button -secondary m-linkRow__share" onClick={onShare}>
          <svg className="a-svg" viewBox="0 0 24 24" aria-hidden="true">
            <path
              d="M12 3v12M7.5 7.5 12 3l4.5 4.5M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span>Share</span>
          <span className="sr-only">{' ' + name + ' link' + srSuffix}</span>
        </button>
      )}
    </li>
  );
}
