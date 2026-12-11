'use client';
/* AIC Creator Platform: the access requests list. Each open request offers Add brand (Add a brand, filled in from
   the request) and a menu-free pair of quiet buttons for Contacted and Decline. */
import Link from 'next/link';
import { useState } from 'react';
import { PILL } from '@/components/table/cells';
import { useToast } from '@/components/providers/ToastProvider';
import { send } from '@/lib/actions';
import { setAccessRequest } from '@/lib/actions/forms';
import type { AccessRequestRow } from '@/lib/data/admin';

export function RequestsTable({ rows }: { rows: AccessRequestRow[] }) {
  const toast = useToast();
  const [busy, setBusy] = useState<string | null>(null);
  if (!rows.length) return <p className="c-empty">No access requests yet. They arrive from the Request access page.</p>;

  const mark = async (r: AccessRequestRow, status: 'contacted' | 'declined') => {
    setBusy(r.id + status);
    const a = await send(setAccessRequest, { id: r.id, status });
    setBusy(null);
    toast(a.ok ? (status === 'declined' ? 'Request declined' : 'Marked as contacted') : a.error);
  };

  return (
    <div className="m-table">
      <div className="m-table__scroll" tabIndex={0} role="region" aria-label="Access requests">
        <table className="m-table__t">
          <thead>
            <tr>
              <th className="m-table__th" scope="col">
                Who
              </th>
              <th className="m-table__th" scope="col">
                Company
              </th>
              <th className="m-table__th" scope="col">
                Type
              </th>
              <th className="m-table__th" scope="col">
                Brand Registry
              </th>
              <th className="m-table__th" scope="col">
                Requested
              </th>
              <th className="m-table__th -pill" scope="col">
                Status
              </th>
              <th className="m-table__th -act" scope="col">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const open = r.status === 'New' || r.status === 'Contacted';
              return (
                <tr key={r.id}>
                  <td>
                    <span className="m-table__who">
                      {r.name}
                      <small>
                        <a className="a-link" href={'mailto:' + r.email}>
                          {r.email}
                        </a>
                      </small>
                    </span>
                  </td>
                  <td>{r.company || '-'}</td>
                  <td>{r.kind}</td>
                  <td>{r.registry}</td>
                  <td className="-meta">{r.requested}</td>
                  <td>
                    <span
                      className={
                        'a-status ' +
                        (PILL[r.status.toLowerCase()] ?? (r.status === 'Brand added' ? '-final' : '-neutral'))
                      }
                    >
                      {r.status}
                    </span>
                  </td>
                  <td className="-act">
                    {open ? (
                      <span className="m-reqActs">
                        {r.status === 'New' ? (
                          <button
                            className="a-button -secondary -sm"
                            type="button"
                            disabled={busy !== null}
                            onClick={() => void mark(r, 'contacted')}
                          >
                            Contacted<span className="sr-only">{' ' + r.name}</span>
                          </button>
                        ) : null}
                        <button
                          className="a-button -secondary -sm"
                          type="button"
                          disabled={busy !== null}
                          onClick={() => void mark(r, 'declined')}
                        >
                          Decline<span className="sr-only">{' ' + r.name}</span>
                        </button>
                        <Link className="a-button -primary -sm" href={'/admin/brands?from=' + r.id + '#add-brand'}>
                          Add brand<span className="sr-only">{' for ' + r.name}</span>
                        </Link>
                      </span>
                    ) : null}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
