'use client';
/* AIC Creator Platform: a link at the end of creator onboarding, shown only for a placement the creator picked. */
import { LinkRow } from '@/components/partials/LinkRow';
import { useLeftOut } from '@/components/ui/Steps';
import type { PlacementKind } from '@/lib/types';

export function PickedLinkRow({ placement, url }: { placement: PlacementKind; url: string }) {
  return <LinkRow placement={placement} url={url} hidden={useLeftOut(placement)} />;
}
