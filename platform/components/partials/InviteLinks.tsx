'use client';
/* AIC Creator Platform: reusable invite links in the Invite creators dialog (Lens pass R14). One link lets many
   creators join on the same terms until its usage cap or expiry; the list shows "4 of 25 used", the expiry, Copy
   and Revoke. Sits inside the dialog's form, so its controls are plain buttons, never a nested form. Stage 13: create
   and revoke call the backend; today the list keeps the change on the client. */
import { useId, useState, useSyncExternalStore } from 'react';
import { useToast } from '@/components/providers/ToastProvider';
import { CopyButton } from '@/components/ui/CopyButton';
import { Icon } from '@/components/ui/Icon';
import type { InviteLink, PlacementKind } from '@/lib/types';

const noop = () => () => {};

const EXPIRY: [string, string][] = [
  ['Dec 11', 'In 7 days, Dec 11'],
  ['Dec 18', 'In 14 days, Dec 18'],
  ['Dec 31', 'When the campaign ends, Dec 31'],
];

export function InviteLinks({
  links: initial,
  campaign,
  rates,
}: {
  links: InviteLink[];
  campaign: string;
  rates: Record<PlacementKind, number>;
}) {
  const toast = useToast();
  const uid = useId();
  const [links, setLinks] = useState(initial);
  const [cap, setCap] = useState('25');
  const [expires, setExpires] = useState('Dec 18');
  const base = rates.manychat + '%, ' + rates['link-in-bio'] + '%, ' + rates['facebook-bio-button'] + '%';
  const templates: [string, number | undefined][] = [
    ['Standard: ' + base, undefined],
    ['With retainer: ' + base + ', $250 a month', 250],
  ];
  const [tpl, setTpl] = useState(0);
  const origin = useSyncExternalStore(
    noop,
    () => window.location.origin,
    () => '',
  );

  const create = () => {
    const n = Math.max(1, Math.min(500, Math.round(Number(cap) || 0)));
    const code = 'wg-' + Math.random().toString(36).slice(2, 6);
    setLinks((ls) => [
      {
        id: code,
        url: '/invite?link=' + code,
        used: 0,
        cap: n,
        expiresOn: expires,
        template: templates[tpl][0],
        rates,
        retainer: templates[tpl][1],
      },
      ...ls,
    ]);
    toast('Invite link created');
  };

  return (
    <div className="m-inviteLinks">
      <p className="a-field__help">
        {'One link for many creators. Anyone with it can join ' +
          campaign +
          ' on these terms until it is used up, expires or you revoke it.'}
      </p>
      <div className="m-inviteLinks__new">
        <div className="a-field">
          <label className="a-field__label" htmlFor={uid + 'cap'}>
            Usage cap
          </label>
          <input
            className="a-input"
            id={uid + 'cap'}
            type="text"
            inputMode="numeric"
            value={cap}
            onChange={(e) => setCap(e.target.value.replace(/\D/g, ''))}
          />
        </div>
        <div className="a-field">
          <label className="a-field__label" htmlFor={uid + 'exp'}>
            Expires
          </label>
          <span className="a-select -field">
            <select id={uid + 'exp'} value={expires} onChange={(e) => setExpires(e.target.value)}>
              {EXPIRY.map(([v, l]) => (
                <option key={v} value={v}>
                  {l}
                </option>
              ))}
            </select>
            <Icon name="i-chev" />
          </span>
        </div>
        <div className="a-field m-inviteLinks__tpl">
          <label className="a-field__label" htmlFor={uid + 'tpl'}>
            Commission template
          </label>
          <span className="a-select -field">
            <select id={uid + 'tpl'} value={tpl} onChange={(e) => setTpl(Number(e.target.value))}>
              {templates.map(([l], i) => (
                <option key={l} value={i}>
                  {l}
                </option>
              ))}
            </select>
            <Icon name="i-chev" />
          </span>
        </div>
        <button type="button" className="a-button -primary m-inviteLinks__create" onClick={create}>
          <Icon name="i-plus" />
          Create link
        </button>
      </div>
      <ul className="m-inviteLinks__list" aria-label="Invite links">
        {links.map((l) => {
          const full = origin + l.url;
          const left = l.cap - l.used;
          return (
            <li key={l.id} className={'m-inviteLinks__row' + (l.revoked ? ' is-revoked' : '')}>
              <div className="m-inviteLinks__main">
                <p className="m-inviteLinks__url" title={full}>
                  {full.replace(/^https?:\/\//, '')}
                </p>
                <p className="m-inviteLinks__meta">
                  <span className="m-inviteLinks__used">
                    <span
                      className="m-inviteLinks__bar"
                      style={{ width: Math.round((l.used / l.cap) * 100) + '%' }}
                      aria-hidden="true"
                    />
                  </span>
                  <span>{l.used + ' of ' + l.cap + ' used'}</span>
                  <span>{l.revoked ? 'Revoked' : 'Expires ' + l.expiresOn}</span>
                </p>
                <p className="m-inviteLinks__tplLine">{l.template}</p>
              </div>
              {l.revoked ? (
                <span className="a-status -neutral">Revoked</span>
              ) : (
                <span className="m-inviteLinks__acts">
                  <CopyButton className="a-button -secondary -sm" text={full} name={'Invite'} disabled={left <= 0}>
                    {(copied) => (
                      <>
                        <span>{copied ? 'Copied' : 'Copy'}</span>
                        <span className="sr-only">{' invite link, ' + l.used + ' of ' + l.cap + ' used'}</span>
                      </>
                    )}
                  </CopyButton>
                  <button
                    type="button"
                    className="a-button -secondary -sm m-inviteLinks__revoke"
                    onClick={() => {
                      setLinks((ls) => ls.map((x) => (x.id === l.id ? { ...x, revoked: true } : x)));
                      toast('Invite link revoked');
                    }}
                  >
                    Revoke
                  </button>
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
