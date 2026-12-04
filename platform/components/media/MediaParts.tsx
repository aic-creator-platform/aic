/* AIC Creator Platform: small pieces the media screens share. */
import { Img } from '@/components/media/Img';
import type { MediaCreator } from '@/lib/media';

export function Avatar({ creator }: { creator: MediaCreator }) {
  if (creator.img) return <Img className="a-avatar" src={creator.img} alt="" sizes="32px" />;
  const initials = creator.name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2);
  return (
    <span className="a-initials" aria-hidden="true">
      {initials}
    </span>
  );
}

/** "today", "1d ago", "12d ago" */
export function ago(day: number, today: number): string {
  const d = today - day;
  return d <= 0 ? 'today' : d + 'd ago';
}
