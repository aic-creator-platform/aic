'use client';
/* AIC Creator Platform: one tracking link to copy (m-linkRow), in the Copy a link sheet, on /creator/links and at
   the end of creator onboarding. `announce` speaks the copy in the owner's own live line instead of the toast. */
import { CopyButton } from '@/components/ui/CopyButton';
import { Icon } from '@/components/ui/Icon';
import { MidTrunc } from '@/components/ui/MidTrunc';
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
}: {
  placement: PlacementKind;
  url: string;
  meta?: string;
  srSuffix?: string;
  hidden?: boolean;
  announce?: (message: string) => void;
}) {
  const name = PLACEMENT_NAME[placement];
  const shown = linkParts(url);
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
        <MidTrunc as="p" className="m-linkRow__url" start={shown.start} end={shown.end} />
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
    </li>
  );
}
