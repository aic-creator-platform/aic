'use client';
/* AIC Creator Platform: one campaign's Media tab on Brand > Campaigns (4 Dec), as Lens's campaign media statistics:
   the statistic tiles and chart for this campaign only, in the brand's date range, then its five most viewed videos.
   A video opens the same drawer as Brand > Media. */
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { useDateRange } from '@/components/providers/DateRangeProvider';
import { dollars, groups } from '@/lib/format';
import {
  compact,
  isPacked,
  salesAfter,
  unpackMedia,
  viewsIn,
  type MediaData,
  type MediaFilter,
  type MediaPost,
  type PackedMedia,
  type Span,
} from '@/lib/media';
import { daysBetween } from '@/lib/range';
import { ROUTES } from '@/lib/routes';
import { StatTiles } from './CreatorMediaParts';
import { Img } from './Img';
import { MediaDrawer } from './MediaDrawer';
import { Avatar, ago } from './MediaParts';
import { PlatformIcon } from './PlatformIcon';
import { useMediaDetails } from './useMediaDetails';

const TOP = 5;

export function CampaignMedia({ data: sent, campaign }: { data: MediaData | PackedMedia; campaign: string }) {
  const data = useMemo(() => unpackMedia(sent), [sent]);
  const packed = isPacked(sent);
  const { range, comparison, vs } = useDateRange();
  const [open, setOpen] = useState<MediaPost | null>(null);
  const [opener, setOpener] = useState<HTMLElement | null>(null);
  const last = data.days.length - 1;
  const at = (iso: string) => daysBetween(data.start, iso);
  const cur: Span = { from: Math.max(0, at(range.start)), to: Math.min(last, at(range.end)) };
  const prev: Span | null =
    comparison && at(comparison.start) >= 0
      ? { from: at(comparison.start), to: Math.min(last, at(comparison.end)) }
      : null;
  const f: MediaFilter = { brandId: '', campaign, creatorKey: '', platform: '' };
  const labels = data.days.slice(cur.from, cur.to + 1);
  const rangeText = labels.length ? labels[0] + ' to ' + labels[labels.length - 1] : 'no days';
  const byKey = useMemo(() => new Map(data.creators.map((c) => [c.key, c])), [data.creators]);

  const posts = data.posts.filter((p) => p.campaign === campaign && p.day <= cur.to);
  const top = posts
    .map((p) => ({ p, v: viewsIn(p, cur) }))
    .filter((r) => r.v > 0)
    .sort((a, b) => b.v - a.v)
    .slice(0, TOP);
  const full = useMediaDetails(packed, [...top.map((r) => r.p), ...(open ? [open] : [])]);
  const topFull = top.map((r) => ({ ...r, p: full(r.p) }));
  const creators = new Set(posts.filter((p) => p.day >= cur.from).map((p) => p.creatorKey)).size;

  return (
    <div className="c-campMedia">
      <p className="c-campMedia__sum">
        {creators + (creators === 1 ? ' creator' : ' creators') + ' posted for ' + campaign + ', ' + rangeText}
      </p>
      <StatTiles
        data={data}
        f={f}
        cur={cur}
        prev={prev}
        vs={comparison ? vs : ''}
        labels={labels}
        rangeText={rangeText}
      />
      <div className="c-campMedia__head">
        <h3 className="c-campMedia__title">Most viewed</h3>
        <Link className="a-link" href={ROUTES.brandMedia}>
          All media
        </Link>
      </div>
      {top.length === 0 ? (
        <p className="m-mediaList__empty">No videos for {campaign} gained views in this range.</p>
      ) : (
        <ul className="m-mediaGrid c-campMedia__grid" aria-label={campaign + ', most viewed videos'}>
          {topFull.map(({ p, v }) => {
            const c = byKey.get(p.creatorKey);
            const s = salesAfter(p, c);
            return (
              <li key={p.id}>
                <button
                  className="m-mediaCard"
                  type="button"
                  data-post={p.id}
                  onClick={(e) => {
                    setOpener(e.currentTarget);
                    setOpen(p);
                  }}
                  aria-label={(c?.name ?? p.account) + ', ' + p.caption + ', ' + groups(v) + ' views'}
                >
                  <span className="m-mediaCard__thumb">
                    <Img src={p.thumb} alt="" sizes="(max-width: 640px) 50vw, 220px" />
                    <span className="m-mediaCard__plat">
                      <PlatformIcon platform={p.platform} />
                    </span>
                  </span>
                  <span className="m-mediaCard__body">
                    <span className="m-mediaCard__who">
                      {c && <Avatar creator={c} />}
                      <span className="m-mediaCard__name">{c?.name}</span>
                    </span>
                    <span className="m-mediaCard__cap">{p.caption}</span>
                    <span className="m-mediaCard__nums">
                      <span className="m-mediaCard__views">
                        <strong>+{compact(v)}</strong> views
                      </span>
                      <span className="m-mediaCard__age">{ago(p.day, last)}</span>
                    </span>
                    <span className="m-mediaCard__sales">
                      {dollars(s.sales)} sales in {s.days === 1 ? '1 day' : s.days + ' days'}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
      <MediaDrawer
        post={open ? full(open) : null}
        creator={open ? byKey.get(open.creatorKey) : undefined}
        days={data.days}
        dates={data.dates}
        opener={opener}
        onClose={() => setOpen(null)}
      />
    </div>
  );
}
