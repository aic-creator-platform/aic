'use client';
/* AIC Creator Platform: the Invite creators form: choose the campaign (when there are several), search the list,
   pick creators, and the send button counts the picks ("Send 3 invites", then "3 invites sent"). The campaign's
   rates fill the commission fields; changing the campaign refills them. Picks are sent by creator id. */
import { useState, type ReactNode } from 'react';
import { Img } from '@/components/media/Img';
import { CheckedForm, FormConfirm } from '@/components/ui/Form';
import { Icon } from '@/components/ui/Icon';
import { Seg } from '@/components/ui/Seg';
import { InviteLinks } from './InviteLinks';
import { inviteCreators } from '@/lib/actions/forms';
import type { InviteDraft, InviteLink } from '@/lib/types';

const initials = (name: string) =>
  name
    .split(' ')
    .map((w) => w[0])
    .join('');

const NO_RULES = {};

export function InviteCreatorsForm({
  draft: d,
  head,
  inviteLinks = [],
}: {
  draft: InviteDraft;
  head: ReactNode;
  /** reusable invite links for the campaign (Lens pass R14) */
  inviteLinks?: InviteLink[];
}) {
  const [mode, setMode] = useState<'pick' | 'link'>('pick');
  const [campaignId, setCampaignId] = useState(d.campaignId ?? '');
  const camp = d.campaigns?.find((c) => c.id === campaignId);
  const rates = camp?.rates ?? d.rates;
  const campaignName = camp?.name ?? d.campaign;
  const endsOn = camp?.endsOn ?? d.endsOn;
  const [picked, setPicked] = useState(
    () => new Set(d.candidates.filter((c) => c.picked).map((c) => c.id ?? c.handle)),
  );
  const [q, setQ] = useState('');
  const n = picked.size;
  const v = q.trim().toLowerCase();
  return (
    <CheckedForm rules={NO_RULES} method="dialog">
      {head}
      <div className="m-dialog__body m-inviteMode">
        <Seg
          label="How to invite"
          value={mode}
          onChange={setMode}
          options={[
            { value: 'pick', label: 'Pick creators' },
            { value: 'link', label: 'Invite link' },
          ]}
        />
      </div>
      {mode === 'link' && (
        <div className="m-dialog__body">
          <InviteLinks links={inviteLinks} campaign={campaignName} campaignId={campaignId} rates={rates} />
        </div>
      )}
      <div className="m-dialog__body" hidden={mode !== 'pick'}>
        <input type="hidden" name="campaign" value={campaignId} />
        {d.campaigns && d.campaigns.length > 1 && (
          <div className="a-field">
            <label className="a-field__label" htmlFor="ic-campaign">
              Campaign
            </label>
            <span className="a-select -field">
              <select id="ic-campaign" value={campaignId} onChange={(e) => setCampaignId(e.target.value)}>
                {d.campaigns.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name + ', ' + c.brand}
                  </option>
                ))}
              </select>
              <Icon name="i-chev" />
            </span>
          </div>
        )}
        <label className="a-field -search -full">
          <span className="sr-only">Search creators</span>
          <Icon name="i-search" />
          <input
            className="a-input"
            type="search"
            placeholder="Search creators"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </label>
        <ul className="m-pickList">
          {d.candidates.map((c) => {
            const sub = '@' + c.handle + ', ' + c.campaigns.join(', ');
            return (
              <li key={c.id ?? c.handle} hidden={!!v && (c.name + sub).toLowerCase().indexOf(v) < 0}>
                <label className="m-pick">
                  <input
                    className="a-check"
                    type="checkbox"
                    name="creators"
                    value={c.id ?? '@' + c.handle}
                    checked={picked.has(c.id ?? c.handle)}
                    onChange={(e) =>
                      setPicked((s) => {
                        const next = new Set(s);
                        if (e.target.checked) next.add(c.id ?? c.handle);
                        else next.delete(c.id ?? c.handle);
                        return next;
                      })
                    }
                  />
                  {c.photo ? (
                    <Img src={c.photo} alt="" className="a-avatar" sizes="32px" />
                  ) : (
                    <span className="a-initials" aria-hidden="true">
                      {initials(c.name)}
                    </span>
                  )}
                  <span className="m-pick__who">
                    {c.name}
                    <small>{sub}</small>
                  </span>
                </label>
              </li>
            );
          })}
        </ul>
        <fieldset className="a-field" key={campaignId}>
          <legend className="a-field__label">Commission for this invite</legend>
          <div className="m-fieldRow">
            {(
              [
                ['ic-mc', 'rate_manychat', 'ManyChat', rates.manychat],
                ['ic-fb', 'rate_facebook_bio_button', 'Facebook bio button', rates['facebook-bio-button']],
                ['ic-lib', 'rate_link_in_bio', 'Link-in-bio', rates['link-in-bio']],
              ] as const
            ).map(([id, name, label, rate]) => (
              <div className="a-field" key={id}>
                <label className="a-field__help" htmlFor={id}>
                  {label}
                </label>
                <span className="a-field__suffix">
                  <input
                    className="a-input"
                    id={id}
                    name={name}
                    type="text"
                    inputMode="decimal"
                    defaultValue={String(rate)}
                  />
                  <span aria-hidden="true">%</span>
                </span>
              </div>
            ))}
          </div>
        </fieldset>
        <div className="a-field">
          <label className="a-field__label" htmlFor="ic-ret">
            Monthly retainer <span className="a-field__tag">Optional</span>
          </label>
          <input
            className="a-input"
            id="ic-ret"
            name="monthly_retainer"
            type="text"
            inputMode="decimal"
            aria-describedby="ic-ret-help"
          />
          <p className="a-field__help" id="ic-ret-help">
            Added to each monthly statement on top of commission.
          </p>
        </div>
        <div className="a-field">
          <label className="a-field__label" htmlFor="ic-msg">
            Message <span className="a-field__tag">Optional</span>
          </label>
          <textarea
            key={campaignId}
            className="a-input"
            id="ic-msg"
            name="message"
            maxLength={500}
            aria-describedby="ic-msg-help"
            defaultValue={campaignName + ' runs to ' + endsOn + ". We'd love to have you on it."}
          />
          <p className="a-field__help" id="ic-msg-help">
            Shown on their invite page.
          </p>
        </div>
      </div>
      <div className="m-dialog__foot" hidden={mode !== 'pick'}>
        <FormConfirm
          className="a-button -primary"
          dialog="invite-creators"
          action={inviteCreators}
          toast={n + (n === 1 ? ' invite sent' : ' invites sent')}
          disabled={n === 0}
        >
          {'Send ' + n + (n === 1 ? ' invite' : ' invites')}
        </FormConfirm>
      </div>
    </CheckedForm>
  );
}
