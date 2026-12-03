/* AIC Creator Platform: the three placements, their names and the icon each one wears (a-iconTile). */
import type { Placement, PlacementKind } from '@/lib/types';

export const PLACEMENT_ICON: Record<PlacementKind, string> = {
  manychat: 'i-chat',
  'link-in-bio': 'i-bio',
  'facebook-bio-button': 'i-tap',
};
export const PLACEMENT_NAME: Record<PlacementKind, Placement['name']> = {
  manychat: 'ManyChat',
  'link-in-bio': 'Link-in-bio',
  'facebook-bio-button': 'Facebook bio button',
};
