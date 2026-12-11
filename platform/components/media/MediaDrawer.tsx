'use client';
/* AIC Creator Platform: one video's numbers in a right-side drawer, so the media list stays in view. Opened from
   a card or a row; Esc, the close button or a click outside closes it and focus goes back to that card or row. On
   phones it is a full-height sheet. */
import { useRef } from 'react';
import { Img } from '@/components/media/Img';
import { SideSheet } from '@/components/ui/Dialog';
import { Icon } from '@/components/ui/Icon';
import { dollars, groups, moneyText } from '@/lib/format';
import { clock, postDays, salesAfter, totalViews, type MediaCreator, type MediaPost } from '@/lib/media';
import { PlatformIcon } from './PlatformIcon';
import { ViewsChart } from './ViewsChart';
import { Avatar } from './MediaParts';

export function MediaDrawer({
  post,
  creator,
  days,
  dates,
  opener,
  onClose,
}: {
  post: MediaPost | null;
  creator: MediaCreator | undefined;
  days: string[];
  dates: string[];
  opener: HTMLElement | null;
  onClose: () => void;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const p = post;
  const views = p ? totalViews(p) : 0;
  const after = p ? salesAfter(p, creator) : { sales: 0, days: 0 };
  const chart = p ? postDays(p, days) : { labels: [], views: [] };
  const stats: [string, string][] = p
    ? [
        ['Views', groups(views)],
        ['Reach', groups(Math.round(views * p.reachRate))],
        ['Likes', groups(Math.round(views * p.likeRate))],
        ['Comments', groups(Math.round(views * p.commentRate))],
        ['Shares', groups(Math.round(views * p.shareRate))],
        ['Saves', groups(Math.round(views * p.saveRate))],
        // Instagram gives a Reel's average watch time but not its length, and photos have neither
        ...(p.watch
          ? [['Average watch time', clock(p.watch) + (p.length ? ' of ' + clock(p.length) : '')] as [string, string]]
          : []),
      ]
    : [];
  return (
    <SideSheet
      className="m-mediaDrawer"
      aria-label={p ? 'Video by ' + (creator?.name ?? p.account) : 'Video'}
      open={!!p}
      onClose={onClose}
      focusRef={closeRef}
      returnFocus={() => opener}
    >
      {p && (
        <>
          <div className="m-mediaDrawer__head">
            <div className="m-mediaDrawer__who">
              {creator && <Avatar creator={creator} />}
              <div>
                <p className="m-mediaDrawer__name">{creator?.name}</p>
                <p className="m-mediaDrawer__sub">
                  <PlatformIcon platform={p.platform} label /> <span aria-hidden="true">·</span> {p.account}
                </p>
              </div>
            </div>
            <button
              className="a-iconButton m-mediaDrawer__close"
              type="button"
              aria-label="Close"
              ref={closeRef}
              onClick={onClose}
            >
              <Icon name="i-close" />
            </button>
          </div>
          <div className="m-mediaDrawer__body">
            <div className="m-mediaDrawer__top">
              <div className="m-mediaDrawer__thumb">
                <Img src={p.thumb} alt={p.thumbAlt} sizes="160px" />
                {p.length ? <span className="m-mediaDrawer__len">{clock(p.length)}</span> : null}
              </div>
              <div className="m-mediaDrawer__what">
                <p className="m-mediaDrawer__caption">{p.caption}</p>
                <p className="m-mediaDrawer__meta">
                  Posted {dates[p.day]} at {p.time}
                </p>
                <p className="m-mediaDrawer__meta">{p.campaign}</p>
                <a className="a-button -secondary m-mediaDrawer__open" href={p.url} target="_blank" rel="noopener">
                  <span>Open original post</span>
                  <Icon name="i-arrow" />
                </a>
              </div>
            </div>

            <section className="m-mediaDrawer__sales" aria-labelledby="md-sales">
              <h3 id="md-sales">Sales from {creator?.name.split(' ')[0]}&rsquo;s links in the 7 days after posting</h3>
              <p className="m-mediaDrawer__salesFig">{dollars(after.sales)}</p>
              <p className="m-mediaDrawer__meta">
                {after.days < 7
                  ? after.days === 1
                    ? 'Posted today, so 1 day so far'
                    : after.days + ' days so far, ' + days[p.day] + ' to ' + days[p.day + after.days - 1]
                  : days[p.day] + ' to ' + days[p.day + 6]}
                {views >= 1000 ? ' · ' + moneyText((after.sales / views) * 1000) + ' per 1,000 views' : ''}
              </p>
            </section>

            <dl className="m-mediaDrawer__stats">
              {stats.map(([dt, dd]) => (
                <div key={dt}>
                  <dt>{dt}</dt>
                  <dd>{dd}</dd>
                </div>
              ))}
            </dl>

            <section className="m-mediaDrawer__chart" aria-labelledby="md-chart">
              <h3 id="md-chart">Views per day</h3>
              <ViewsChart
                labels={chart.labels}
                values={chart.views}
                label={'Views per day for this video, ' + chart.labels[0] + ' to ' + chart.labels.at(-1)}
                height={150}
                small
              />
            </section>
          </div>
        </>
      )}
    </SideSheet>
  );
}
