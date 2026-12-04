'use client';
/* AIC Creator Platform: creators ranked by views, link sales or sales per 1,000 views, each with their share of
   the views. Sales per 1,000 views needs 5,000 views to rank; under that it shows a dash and goes last. */
import { useState } from 'react';
import { Icon } from '@/components/ui/Icon';
import { dollars, moneyText } from '@/lib/format';
import { compact, type RankRow } from '@/lib/media';
import { Avatar } from './MediaParts';

type By = 'views' | 'sales' | 'per1k';
const BY: { value: By; label: string }[] = [
  { value: 'views', label: 'Views' },
  { value: 'sales', label: 'Sales' },
  { value: 'per1k', label: 'Sales per 1,000 views' },
];

export function Ranking({ rows, range, showBrand }: { rows: RankRow[]; range: string; showBrand: boolean }) {
  const [by, setBy] = useState<By>('views');
  const [all, setAll] = useState(false);
  const sorted = [...rows].sort((a, b) =>
    by === 'views' ? b.views - a.views : by === 'sales' ? b.sales - a.sales : (b.per1k ?? -1) - (a.per1k ?? -1),
  );
  const shown = all ? sorted : sorted.slice(0, 8);
  return (
    <section className="m-tile m-rank" aria-labelledby="rk-title">
      <div className="m-rank__head">
        <h2 id="rk-title" className="m-postCal__title">
          Ranking
        </h2>
        <p className="m-postCal__sum">{rows.length} creators</p>
        <label className="a-select m-rank__by">
          <span className="m-rank__byLabel" aria-hidden="true">
            Rank by
          </span>
          <select aria-label="Rank by" value={by} onChange={(e) => setBy(e.target.value as By)}>
            {BY.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
          <Icon name="i-chev" />
        </label>
      </div>
      <table className="m-rank__table">
        <thead>
          <tr>
            <th scope="col" className="-num">
              #
            </th>
            <th scope="col">Creator</th>
            <th scope="col" className="-num" aria-sort={by === 'views' ? 'descending' : undefined}>
              Views
            </th>
            <th scope="col" className="-num" aria-sort={by === 'sales' ? 'descending' : undefined}>
              Sales
            </th>
            <th scope="col" className="-num" aria-sort={by === 'per1k' ? 'descending' : undefined}>
              Per 1,000 views
            </th>
          </tr>
        </thead>
        <tbody>
          {shown.map((r, i) => (
            <tr key={r.creator.key}>
              <td className="-num m-rank__n">{i + 1}</td>
              <td>
                <span className="m-postCal__person">
                  <Avatar creator={r.creator} />
                  <span>
                    {r.creator.name}
                    <small>
                      {(showBrand ? r.creator.brandName + ' · ' : '') +
                        (r.creator.accounts.length === 1 ? '1 account' : r.creator.accounts.length + ' accounts') +
                        ' · ' +
                        (r.share * 100).toFixed(1) +
                        '% of views'}
                    </small>
                  </span>
                </span>
                <span className="m-rank__share" aria-hidden="true">
                  <i style={{ width: Math.max(1, r.share * 100) + '%' }} />
                </span>
              </td>
              <td className="-num">{compact(r.views)}</td>
              <td className="-num">{dollars(r.sales)}</td>
              <td className="-num">{r.per1k === null ? '–' : moneyText(r.per1k)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="m-rank__foot">
        <p className="m-rank__note">
          {range}. Sales are from each creator&rsquo;s tracking links. Per 1,000 views shows from 5,000 views.
        </p>
        {rows.length > 8 && (
          <button className="a-link m-rank__all" type="button" onClick={() => setAll((v) => !v)}>
            {all ? 'Show the top 8' : 'See all ' + rows.length}
          </button>
        )}
      </div>
    </section>
  );
}
