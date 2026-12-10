'use client';
/* AIC Creator Platform: the Media screen (R10 to R12). KPI tiles with deltas against the period before, views per
   day, the posts as a grid or a list with sorting and Show more, the posting calendar and the ranking; filters for
   brand (admin), campaign, creator, platform and the date range. A post opens the video drawer. The brand screen
   shares the brand's date range (DateRangeProvider); the admin screen keeps its own. */
import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import { Img } from '@/components/media/Img';
import { DateRangeProvider, useDateRange } from '@/components/providers/DateRangeProvider';
import { DateRangeButton } from '@/components/ui/DateRange';
import { Glyph } from '@/components/partials/SocialConnections';
import { Dropdown } from '@/components/ui/Dropdown';
import { Icon } from '@/components/ui/Icon';
import { Seg } from '@/components/ui/Seg';
import { dollars, groups, moneyText } from '@/lib/format';
import {
  calendar,
  change,
  clock,
  compact,
  matches,
  perDay,
  ranking,
  salesAfter,
  totals,
  viewsIn,
  isPacked,
  unpackMedia,
  type MediaData,
  type MediaFilter,
  type PackedMedia,
  type MediaPlatform,
  type MediaPost,
  type Span,
} from '@/lib/media';
import { cx } from '@/lib/cx';
import { daysBetween } from '@/lib/range';
import type { TrackedAccount } from '@/lib/types';
import { StatTiles, YourAccounts } from './CreatorMediaParts';
import { MediaDrawer } from './MediaDrawer';
import { Avatar, ago } from './MediaParts';
import { PlatformIcon } from './PlatformIcon';
import { PostingCalendar } from './PostingCalendar';
import { Ranking } from './Ranking';
import { useMediaDetails } from './useMediaDetails';
import { ViewsChart } from './ViewsChart';

const PAGE = 10;

type Sort = 'views' | 'newest' | 'likes' | 'sales';
const SORTS: { value: Sort; label: string }[] = [
  { value: 'views', label: 'Most views' },
  { value: 'newest', label: 'Newest' },
  { value: 'likes', label: 'Most likes' },
  { value: 'sales', label: 'Most sales after posting' },
];

type Sent = MediaData | PackedMedia;

/** the set as sent (whole, or packed when large), and whether its posts' details come later */
function useSet(sent: Sent): { data: MediaData; packed: boolean } {
  return useMemo(() => ({ data: unpackMedia(sent), packed: isPacked(sent) }), [sent]);
}

/** Admin > Media at 2,000 creators: one brand at a time, chosen in the Brand filter (it reloads the page) */
export type BrandPick = { current: string; brands: { id: string; name: string }[] } | null;

export function BrandMediaScreen({ data }: { data: Sent }) {
  const set = useSet(data);
  return <Ranged {...set} admin={false} />;
}

/** Creator > Media: the creator's own posts, statistic tiles as in Lens, and their accounts ranked */
export function CreatorMediaScreen({ data, accounts }: { data: Sent; accounts: TrackedAccount[] }) {
  const set = useSet(data);
  return (
    <DateRangeProvider>
      <Ranged {...set} admin={false} accounts={accounts} />
    </DateRangeProvider>
  );
}

export function AdminMediaScreen({ data, pick = null }: { data: Sent; pick?: BrandPick }) {
  const set = useSet(data);
  return (
    <DateRangeProvider>
      <Ranged {...set} admin pick={pick} />
    </DateRangeProvider>
  );
}

/** the shared range (and its comparison) as day indexes into the days held, clipped to them */
function Ranged({
  data,
  packed,
  admin,
  accounts,
  pick = null,
}: {
  data: MediaData;
  packed: boolean;
  admin: boolean;
  accounts?: TrackedAccount[];
  pick?: BrandPick;
}) {
  const { range, comparison, vs } = useDateRange();
  const last = data.days.length - 1;
  const at = (iso: string) => daysBetween(data.start, iso);
  const cur: Span = { from: Math.max(0, at(range.start)), to: Math.min(last, at(range.end)) };
  const prev: Span | null =
    comparison && at(comparison.start) >= 0
      ? { from: at(comparison.start), to: Math.min(last, at(comparison.end)) }
      : null;
  return (
    <MediaScreen
      data={data}
      cur={cur}
      prev={prev}
      vs={vs}
      noCompare={!comparison}
      clipped={at(range.start) < 0}
      rangeKey={range.start + range.end}
      admin={admin}
      accounts={accounts}
      packed={packed}
      pick={pick}
    />
  );
}

function Select({
  label,
  value,
  onChange,
  options,
  className,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
  className?: string;
}) {
  return (
    <span className={cx('a-select m-mediaBar__select', className)}>
      <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <Icon name="i-chev" />
    </span>
  );
}

function Delta({ cur, prev, vs }: { cur: number | null; prev: number | null; vs: string }) {
  if (!vs) return null;
  const c = cur === null || prev === null ? null : change(cur, prev);
  if (c === null) return <p className="m-mediaKpi__delta">No figures {vs.replace(/^vs /, 'for ')}</p>;
  const up = c >= 0.05;
  const down = c <= -0.05;
  return (
    <p className={cx('m-mediaKpi__delta', up && '-good', down && '-bad')}>
      <Icon name={up ? 'i-up' : down ? 'i-down' : 'i-flat'} />
      <span>
        {(c >= 0 ? '+' : '−') + Math.abs(c).toFixed(1) + '%'} <small>{vs}</small>
      </span>
    </p>
  );
}

function MediaScreen({
  data,
  cur,
  prev,
  vs,
  noCompare,
  clipped,
  rangeKey,
  admin,
  accounts: mineAccounts,
  packed,
  pick,
}: {
  data: MediaData;
  cur: Span;
  prev: Span | null;
  vs: string;
  noCompare: boolean;
  clipped: boolean;
  rangeKey: string;
  admin: boolean;
  /** set on Creator > Media: the creator's own accounts */
  accounts?: TrackedAccount[];
  /** the posts' words and pictures are fetched for the ones on screen */
  packed: boolean;
  pick: BrandPick;
}) {
  const router = useRouter();
  const mine = mineAccounts !== undefined;
  const [f, setF] = useState<MediaFilter>({ brandId: '', campaign: '', creatorKey: '', platform: '' });
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [sort, setSort] = useState<Sort>('views');
  const [more, setMore] = useState({ key: '', n: PAGE });
  const count = more.key === rangeKey ? more.n : PAGE;
  const setCount = (n: number) => setMore({ key: rangeKey, n });
  const [open, setOpen] = useState<MediaPost | null>(null);
  const [opener, setOpener] = useState<HTMLElement | null>(null);

  const today = data.days.length - 1;
  const labels = data.days.slice(cur.from, cur.to + 1);
  const days = labels.length;
  const rangeText = days ? labels[0] + ' to ' + labels[days - 1] : 'no days';
  const creatorsByKey = useMemo(() => new Map(data.creators.map((c) => [c.key, c])), [data.creators]);

  const set = (patch: Partial<MediaFilter>) => {
    setF((old) => ({ ...old, ...patch }));
    setCount(PAGE);
  };

  const t = totals(data, f, cur);
  const tp = prev ? totals(data, f, prev) : null;
  const daily = perDay(data, f, cur);
  const cal = calendar(data, f, cur);
  const rank = ranking(data, f, cur);

  /* the media list: posts that gained views in the range, with their range figures */
  const rows = (() => {
    const out = data.posts
      .filter((p) => matches(p, f) && p.day >= cur.from && p.day <= cur.to)
      .map((p) => {
        const v = viewsIn(p, cur);
        return { p, v, likes: Math.round(v * p.likeRate), sales: salesAfter(p, creatorsByKey.get(p.creatorKey)) };
      });
    out.sort((a, b) =>
      sort === 'views'
        ? b.v - a.v
        : sort === 'newest'
          ? b.p.day - a.p.day
          : sort === 'likes'
            ? b.likes - a.likes
            : b.sales.sales - a.sales.sales,
    );
    return out;
  })();

  const full = useMediaDetails(packed, [...rows.slice(0, count).map((r) => r.p), ...(open ? [open] : [])]);
  const shown = rows.slice(0, count).map((r) => ({ ...r, p: full(r.p) }));
  const brandOptions = [
    { value: '', label: 'All brands' },
    ...data.brands.map((b) => ({ value: b.id, label: b.name })),
  ];
  const campaignOptions = [
    { value: '', label: 'All campaigns' },
    ...data.campaigns
      .filter((c) => !f.brandId || c.brandId === f.brandId)
      .map((c) => ({ value: c.name, label: c.name })),
  ];
  const creatorOptions = [
    { value: '', label: 'All creators' },
    ...data.creators
      .filter((c) => !f.brandId || c.brandId === f.brandId)
      .sort((a, b) => a.name.localeCompare(b.name))
      .map((c) => ({ value: c.key, label: admin && !f.brandId ? c.name + ', ' + c.brandName : c.name })),
  ];
  const accounts = data.creators
    .filter((c) => (!f.brandId || c.brandId === f.brandId) && (!f.creatorKey || c.key === f.creatorKey))
    .reduce((n, c) => n + c.accounts.filter((a) => !f.platform || a.platform === f.platform).length, 0);
  const creatorCount = cal.length;

  const openPost = (p: MediaPost, el: HTMLElement) => {
    setOpener(el);
    setOpen(p);
  };

  const kpis: { label: string; value: string; cur: number | null; prev: number | null; hint?: string }[] = [
    { label: 'Views', value: compact(t.views), cur: t.views, prev: tp ? tp.views : null },
    { label: 'Likes', value: compact(t.likes), cur: t.likes, prev: tp ? tp.likes : null },
    { label: 'Comments', value: compact(t.comments), cur: t.comments, prev: tp ? tp.comments : null },
    { label: 'Posts', value: groups(t.posts), cur: t.posts, prev: tp ? tp.posts : null },
    {
      label: 'Sales per 1,000 views',
      value: t.per1k === null ? '–' : moneyText(t.per1k),
      cur: t.per1k,
      prev: tp ? tp.per1k : null,
      hint: dollars(t.sales) + ' from tracking links',
    },
  ];

  return (
    <>
      <div className="o-pageHead">
        <h1 className="u-title">Media</h1>
        <span className="o-pageHead__meta">
          {mine
            ? mineAccounts.length +
              (mineAccounts.length === 1 ? ' account' : ' accounts') +
              ' on Instagram and Facebook'
            : (admin && !f.brandId ? 'All brands · ' : '') +
              creatorCount +
              (creatorCount === 1 ? ' creator · ' : ' creators · ') +
              accounts +
              (accounts === 1 ? ' account' : ' accounts') +
              ' on Instagram and Facebook'}
        </span>
      </div>

      <div className="m-mediaBar" role="group" aria-label="Filters">
        <DateRangeButton align="start" className="m-mediaBar__range" />
        {admin && (
          <Select
            label="Brand"
            value={pick ? pick.current : f.brandId}
            onChange={(v) =>
              pick ? router.push('?brand=' + encodeURIComponent(v)) : set({ brandId: v, campaign: '', creatorKey: '' })
            }
            options={pick ? pick.brands.map((b) => ({ value: b.id, label: b.name })) : brandOptions}
          />
        )}
        <Select label="Campaign" value={f.campaign} onChange={(v) => set({ campaign: v })} options={campaignOptions} />
        {!mine && (
          <Select
            label="Creator"
            value={f.creatorKey}
            onChange={(v) => set({ creatorKey: v })}
            options={creatorOptions}
          />
        )}
        <Dropdown
          className="-pill m-mediaBar__select"
          label="Platform"
          value={f.platform}
          onChange={(v) => set({ platform: v as '' | MediaPlatform })}
          options={[
            { value: '', label: 'Instagram and Facebook' },
            { value: 'instagram', label: 'Instagram', icon: <Glyph platform="Instagram" /> },
            { value: 'facebook', label: 'Facebook', icon: <Glyph platform="Facebook" /> },
          ]}
        />
        {clipped && <span className="m-mediaBar__dates">Post figures start {data.dates[0]}</span>}
      </div>

      {mine ? (
        <StatTiles
          data={data}
          f={f}
          cur={cur}
          prev={prev}
          vs={noCompare ? '' : vs}
          labels={labels}
          rangeText={rangeText}
        />
      ) : (
        <section className="m-tile m-mediaStats" aria-label="Media statistics">
          <div className="m-mediaKpis">
            {kpis.map((k) => (
              <div key={k.label} className={cx('m-mediaKpi', k.hint && '-edge')}>
                <p className="m-mediaKpi__label">{k.label}</p>
                <p className="m-mediaKpi__value">{k.value}</p>
                <Delta cur={k.cur} prev={k.prev} vs={noCompare ? '' : vs} />
                {k.hint && <p className="m-mediaKpi__hint">{k.hint}</p>}
              </div>
            ))}
          </div>
          <div className="m-mediaStats__chart">
            <div className="m-mediaStats__chartHead">
              <h2 className="m-mediaStats__chartTitle">Views per day</h2>
              <span>{rangeText}</span>
            </div>
            <ViewsChart
              labels={labels}
              values={daily.views}
              posts={daily.posts}
              label={'Views per day, ' + rangeText}
            />
          </div>
        </section>
      )}

      <section className="m-mediaList" aria-labelledby="ml-title">
        <div className="m-mediaList__head">
          <h2 id="ml-title" className="m-postCal__title">
            Media
          </h2>
          <span className="m-postCal__sum">
            {rows.length === 1 ? '1 video' : rows.length + ' videos'} posted in these {days} days
          </span>
          <div className="m-mediaList__tools">
            <Select
              label="Sort"
              value={sort}
              onChange={(v) => {
                setSort(v as Sort);
                setCount(PAGE);
              }}
              options={SORTS}
              className="m-mediaList__sort"
            />
            <Seg
              label="Show as"
              value={view}
              onChange={setView}
              options={[
                { value: 'grid', label: 'Grid' },
                { value: 'list', label: 'List' },
              ]}
            />
          </div>
        </div>

        {rows.length === 0 ? (
          <p className="m-mediaList__empty">No videos were posted in this range with these filters.</p>
        ) : view === 'grid' ? (
          <ul className="m-mediaGrid" aria-label="Videos">
            {shown.map(({ p, v, sales }) => {
              const c = creatorsByKey.get(p.creatorKey);
              return (
                <li key={p.id}>
                  <button
                    className="m-mediaCard"
                    type="button"
                    data-post={p.id}
                    onClick={(e) => openPost(p, e.currentTarget)}
                    aria-label={
                      (c?.name ?? p.account) +
                      ', ' +
                      p.caption +
                      ', ' +
                      groups(v) +
                      ' views, posted ' +
                      ago(p.day, today)
                    }
                  >
                    <span className="m-mediaCard__thumb">
                      <Img src={p.thumb} alt="" sizes="(max-width: 640px) 50vw, 220px" />
                      <span className="m-mediaCard__plat">
                        <PlatformIcon platform={p.platform} />
                      </span>
                      <span className="m-mediaCard__len">{clock(p.length)}</span>
                    </span>
                    <span className="m-mediaCard__body">
                      <span className="m-mediaCard__who">
                        {c && <Avatar creator={c} />}
                        <span className="m-mediaCard__name">
                          {mine
                            ? (mineAccounts.find((a) => a.platform.toLowerCase() === p.platform)?.name ?? p.account)
                            : c?.name}
                        </span>
                      </span>
                      <span className="m-mediaCard__cap">{p.caption}</span>
                      <span className="m-mediaCard__nums">
                        <span className="m-mediaCard__views">
                          <strong>+{compact(v)}</strong> views
                        </span>
                        <span className="m-mediaCard__age">{ago(p.day, today)}</span>
                      </span>
                      <span
                        className="m-mediaCard__sales"
                        title="Sales from the creator's tracking links on the posting day and the 6 days after"
                      >
                        {dollars(sales.sales)} sales in {sales.days === 1 ? '1 day' : sales.days + ' days'}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="m-mediaTable__scroll">
            <table className="m-mediaTable">
              <thead>
                <tr>
                  <th scope="col">Video</th>
                  <th scope="col" className="-num" aria-sort={sort === 'views' ? 'descending' : undefined}>
                    Views
                  </th>
                  <th scope="col" className="-num" aria-sort={sort === 'likes' ? 'descending' : undefined}>
                    Likes
                  </th>
                  <th scope="col" className="-num">
                    Comments
                  </th>
                  <th scope="col" className="-num">
                    Avg watch
                  </th>
                  <th scope="col" className="-num" aria-sort={sort === 'newest' ? 'descending' : undefined}>
                    Posted
                  </th>
                  <th scope="col" className="-num" aria-sort={sort === 'sales' ? 'descending' : undefined}>
                    Sales, 7 days after
                  </th>
                </tr>
              </thead>
              <tbody>
                {shown.map(({ p, v, likes, sales }) => {
                  const c = creatorsByKey.get(p.creatorKey);
                  return (
                    <tr key={p.id} onClick={(e) => openPost(p, e.currentTarget.querySelector('button')!)}>
                      <td>
                        <button className="m-mediaTable__open" type="button" data-post={p.id}>
                          <span className="m-mediaTable__thumb">
                            <Img src={p.thumb} alt="" sizes="40px" />
                          </span>
                          <span className="m-mediaTable__what">
                            <span className="m-mediaTable__cap">{p.caption}</span>
                            <small>
                              <PlatformIcon platform={p.platform} /> {c?.name}
                              {admin && !f.brandId ? ' · ' + c?.brandName : ''}
                            </small>
                          </span>
                        </button>
                      </td>
                      <td className="-num">{compact(v)}</td>
                      <td className="-num">{compact(likes)}</td>
                      <td className="-num">{groups(Math.round(v * p.commentRate))}</td>
                      <td className="-num">{clock(p.watch)}</td>
                      <td className="-num">{data.days[p.day]}</td>
                      <td className="-num">
                        {dollars(sales.sales)}
                        {sales.days < 7 ? <small> {sales.days} of 7 days</small> : null}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {rows.length > count && (
          <div className="m-mediaList__more">
            <button className="a-button -secondary" type="button" onClick={() => setCount(count + PAGE)}>
              Show {Math.min(PAGE, rows.length - count)} more
            </button>
            <span>
              {shown.length} of {rows.length}
            </span>
          </div>
        )}
        <p className="m-mediaList__note">
          <Icon name="i-info" />
          Views are the ones gained from {rangeText}. Sales after posting are from {mine ? 'your' : 'the creator’s'}{' '}
          tracking links on the posting day and the 6 days after.
        </p>
      </section>

      {mine ? (
        <YourAccounts accounts={mineAccounts} data={data} f={f} cur={cur} rangeText={rangeText} />
      ) : (
        <>
          <PostingCalendar rows={cal} labels={labels} dates={data.dates} showBrand={admin && !f.brandId} />
          <Ranking rows={rank} range={rangeText} showBrand={admin && !f.brandId} />
        </>
      )}

      <MediaDrawer
        post={open ? full(open) : null}
        creator={open ? creatorsByKey.get(open.creatorKey) : undefined}
        days={data.days}
        dates={data.dates}
        opener={opener}
        onClose={() => setOpen(null)}
      />
    </>
  );
}
