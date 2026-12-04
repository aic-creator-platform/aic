'use client';
/* AIC Creator Platform: who posted on which day. One row per creator, one cell per day of the range (posted, 2 or
   more posts, nothing), days posted, views gained and the last post; the ones with no post in the range in red and
   first. The creator column stays put while the days scroll sideways on phones. */
import { useState, type CSSProperties } from 'react';
import { compact, type CalendarRow } from '@/lib/media';
import { cx } from '@/lib/cx';
import { Avatar } from './MediaParts';

export function PostingCalendar({
  rows,
  labels,
  dates,
  showBrand,
}: {
  rows: CalendarRow[];
  /** day labels of the range */
  labels: string[];
  dates: string[];
  showBrand: boolean;
}) {
  const [onlyMissing, setOnlyMissing] = useState(false);
  const missing = rows.filter((r) => r.daysPosted === 0).length;
  const shown = onlyMissing ? rows.filter((r) => r.daysPosted === 0) : rows;
  const n = labels.length;
  const every = n > 14 ? 7 : 1;
  return (
    <section className="m-tile m-postCal" aria-labelledby="pc-title">
      <div className="m-postCal__head">
        <div>
          <h2 id="pc-title" className="m-postCal__title">
            Posting
          </h2>
          <p className="m-postCal__sum">
            {missing === 0
              ? 'Every creator posted in these ' + n + ' days'
              : missing === 1
                ? '1 creator didn’t post in these ' + n + ' days'
                : missing + ' creators didn’t post in these ' + n + ' days'}
          </p>
        </div>
        <ul className="m-postCal__legend" aria-label="Legend">
          <li>
            <i className="m-postCal__dot -one" /> Posted
          </li>
          <li>
            <i className="m-postCal__dot -two" /> 2 or more posts
          </li>
          <li>
            <i className="m-postCal__dot" /> Nothing
          </li>
        </ul>
        <button
          className="a-chip m-postCal__filter"
          type="button"
          aria-pressed={onlyMissing ? 'true' : 'false'}
          disabled={missing === 0 && !onlyMissing}
          onClick={() => setOnlyMissing((v) => !v)}
        >
          Didn&rsquo;t post ({missing})
        </button>
      </div>
      <div className="m-postCal__scroll" tabIndex={0} aria-label="Posting calendar, scrolls sideways">
        <table className="m-postCal__table" style={{ '--days': n } as CSSProperties}>
          <thead>
            <tr>
              <th scope="col" className="m-postCal__who">
                Creator
              </th>
              <th scope="col" className="m-postCal__days">
                <span className="m-postCal__ticks" aria-hidden="true">
                  {labels.map((l, i) => (
                    <span key={i}>{(n - 1 - i) % every === 0 ? l.split(' ')[1] : ''}</span>
                  ))}
                </span>
                <span className="sr-only">
                  Days, {labels[0]} to {labels[n - 1]}
                </span>
              </th>
              <th scope="col" className="-num">
                Days posted
              </th>
              <th scope="col" className="-num">
                Views
              </th>
              <th scope="col" className="-num">
                Last post
              </th>
            </tr>
          </thead>
          <tbody>
            {shown.map((r) => (
              <tr key={r.creator.key} className={cx(r.daysPosted === 0 && 'is-missing')}>
                <th scope="row" className="m-postCal__who">
                  <span className="m-postCal__person">
                    <Avatar creator={r.creator} />
                    <span>
                      {r.creator.name}
                      <small>
                        {showBrand
                          ? r.creator.brandName
                          : r.creator.accounts.length === 1
                            ? '1 account'
                            : r.creator.accounts.length + ' accounts'}
                      </small>
                    </span>
                  </span>
                </th>
                <td className="m-postCal__days">
                  <span className="m-postCal__cells">
                    {r.cells.map((c, i) => (
                      <i
                        key={i}
                        className={cx('m-postCal__dot', c === 1 && '-one', c > 1 && '-two')}
                        title={labels[i] + ': ' + (c === 0 ? 'no post' : c === 1 ? '1 post' : c + ' posts')}
                      />
                    ))}
                  </span>
                  <span className="sr-only">
                    {r.daysPosted === 0
                      ? 'No posts'
                      : 'Posted on ' +
                        r.cells
                          .map((c, i) => (c ? labels[i] + (c > 1 ? ' (' + c + ' posts)' : '') : ''))
                          .filter(Boolean)
                          .join(', ')}
                  </span>
                </td>
                <td className="-num">
                  {r.daysPosted === 0 ? (
                    <span className="m-postCal__none">Didn&rsquo;t post</span>
                  ) : (
                    r.daysPosted + ' of ' + n
                  )}
                </td>
                <td className="-num">{r.views ? compact(r.views) : '–'}</td>
                <td className="-num">{r.last >= 0 ? dates[r.last] : '–'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
