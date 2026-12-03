/* AIC Creator Platform: the three placements as tiles to tick (profile), all on to start with. */
import { Icon } from '@/components/ui/Icon';

const TILES: [string, string, string, string][] = [
  ['manychat', 'i-chat', 'ManyChat', 'Links that ManyChat sends in your DMs.'],
  ['facebook-bio-button', 'i-tap', 'Facebook bio button', 'The button on your Facebook profile or page.'],
  ['link-in-bio', 'i-bio', 'Link-in-bio', 'The link page in your bio.'],
];

export function PlaceTiles() {
  return (
    <div className="m-placeTiles">
      {TILES.map(([value, icon, name, desc]) => (
        <label key={value} className="m-placeTile">
          <span className="a-iconTile">
            <Icon name={icon} />
          </span>
          <span>
            <span className="m-placeTile__name">{name}</span>
            <span className="m-placeTile__desc">{desc}</span>
          </span>
          <input type="checkbox" name="placements" value={value} defaultChecked />
        </label>
      ))}
    </div>
  );
}
