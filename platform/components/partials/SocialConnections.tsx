'use client';
/* AIC Creator Platform: Instagram and Facebook connections (Lens pass R13), on Creator > Profile, the admin creator
   detail and creator onboarding. Each row shows its status chip (Connected; Expired, reconnect; Not connected), the
   followers AIC last read and when. Connect opens a short sheet on what AIC reads; its button goes on to the
   platform's own login (stage 13: the Meta OAuth redirect), which comes back connected. The admin sees the same rows
   and can send a reconnect reminder instead. */
import { useState } from 'react';
import { useToast } from '@/components/providers/ToastProvider';
import { Dialog, DialogX } from '@/components/ui/Dialog';
import type { SocialConnection } from '@/lib/types';

const compact = (n: number) =>
  n >= 1000 ? (n / 1000).toFixed(n >= 100000 ? 0 : 1).replace(/\.0$/, '') + 'K' : String(n);

const CHIP: Record<SocialConnection['status'], [string, string]> = {
  connected: ['Connected', '-final'],
  expired: ['Expired, reconnect', '-settling'],
  'not-connected': ['Not connected', '-neutral'],
};

export function Glyph({ platform }: { platform: SocialConnection['platform'] }) {
  return (
    <span className={'m-conn__glyph -' + platform.toLowerCase()} aria-hidden="true">
      {platform === 'Instagram' ? (
        <svg viewBox="0 0 24 24" className="a-svg">
          <rect x="3.5" y="3.5" width="17" height="17" rx="5" fill="none" stroke="currentColor" strokeWidth="1.8" />
          <circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="1.8" />
          <circle cx="17.2" cy="6.8" r="1.1" fill="currentColor" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" className="a-svg">
          <path
            d="M13.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4v2.2H7.8v3h2.6V21"
            fill="currentColor"
          />
        </svg>
      )}
    </span>
  );
}

export function SocialConnections({
  connections,
  admin = false,
  name,
}: {
  connections: SocialConnection[];
  /** the admin creator detail: read-only rows with a reminder instead of Connect */
  admin?: boolean;
  /** the creator's first name, for the admin's reminder toast */
  name?: string;
}) {
  const toast = useToast();
  const [rows, setRows] = useState(connections);
  const [sheet, setSheet] = useState<SocialConnection['platform'] | null>(null);
  const [busy, setBusy] = useState(false);

  const connect = () => {
    if (!sheet) return;
    setBusy(true);
    /* stand-in for the round trip to the platform's login; stage 13 redirects to Meta and back */
    window.setTimeout(() => {
      setRows((rs) =>
        rs.map((r) =>
          r.platform === sheet
            ? {
                ...r,
                status: 'connected',
                handle: r.handle ?? '@imanimakes',
                followers: r.followers ?? (sheet === 'Instagram' ? 48200 : 12600),
                syncedAgo: 'just now',
              }
            : r,
        ),
      );
      setBusy(false);
      setSheet(null);
      toast(sheet + ' connected');
    }, 900);
  };

  return (
    <>
      <ul className="m-conn" aria-label="Instagram and Facebook">
        {rows.map((c) => {
          const [chip, tone] = CHIP[c.status];
          return (
            <li className="m-conn__row" key={c.platform}>
              <Glyph platform={c.platform} />
              <div className="m-conn__main">
                <p className="m-conn__name">
                  {c.platform === 'Facebook' ? 'Facebook Page' : 'Instagram'}
                  <span className={'a-status ' + tone}>{chip}</span>
                </p>
                <p className="m-conn__meta">
                  {c.status === 'not-connected' || c.followers === undefined
                    ? c.platform === 'Instagram'
                      ? 'A professional account, so AIC can read its followers and posts'
                      : 'The Page you post from'
                    : [
                        c.page ?? c.handle,
                        compact(c.followers) + ' followers',
                        c.status === 'expired' ? 'last synced ' + c.syncedAgo : 'synced ' + c.syncedAgo,
                      ]
                        .filter(Boolean)
                        .join(', ')}
                </p>
              </div>
              {admin ? (
                c.status === 'expired' && (
                  <button
                    type="button"
                    className="a-button -secondary -sm m-conn__act"
                    onClick={() => toast('Reminder sent to ' + (name ?? 'the creator'))}
                  >
                    Send reminder
                  </button>
                )
              ) : c.status === 'connected' ? null : (
                <button
                  type="button"
                  className={'a-button m-conn__act ' + (c.status === 'expired' ? '-primary' : '-secondary')}
                  onClick={() => setSheet(c.platform)}
                >
                  {c.status === 'expired'
                    ? 'Reconnect'
                    : c.platform === 'Facebook'
                      ? 'Connect a Facebook Page'
                      : 'Connect Instagram'}
                </button>
              )}
            </li>
          );
        })}
      </ul>
      <p className="m-conn__foot">
        {admin
          ? 'Followers update on their own while a connection is live. An expired one stops updating until the creator reconnects.'
          : 'Followers update on their own while connected. Instagram and Facebook only.'}
      </p>
      {!admin && (
        <Dialog
          open={sheet !== null}
          onClose={() => !busy && setSheet(null)}
          className="m-dialog m-connSheet"
          aria-labelledby="conn-title"
          initialFocus="native"
        >
          <div className="m-dialog__head">
            <h2 className="m-dialog__title" id="conn-title">
              {sheet === 'Facebook' ? 'Connect a Facebook Page' : 'Connect Instagram'}
            </h2>
            <DialogX />
          </div>
          <div className="m-dialog__body">
            <p className="m-connSheet__lead">
              {'You sign in on ' + (sheet ?? 'Instagram') + ' itself. AIC never sees your password.'}
            </p>
            <h3 className="m-connSheet__sub">What AIC reads</h3>
            <ul className="m-connSheet__list -yes">
              <li>Followers</li>
              <li>Your posts and Reels</li>
              <li>Views, likes and comments on them</li>
            </ul>
            <h3 className="m-connSheet__sub">What AIC never does</h3>
            <ul className="m-connSheet__list -no">
              <li>Post for you</li>
              <li>Read or send messages</li>
            </ul>
            <p className="u-note m-connSheet__note">
              You need an Instagram professional account (Creator or Business), linked to your Facebook Page. You can
              switch in the Instagram app in under a minute.
            </p>
          </div>
          <div className="m-dialog__foot">
            <button type="button" className="a-button -primary" onClick={connect} disabled={busy}>
              {busy ? 'Connecting…' : 'Continue to ' + (sheet ?? 'Instagram')}
            </button>
          </div>
        </Dialog>
      )}
    </>
  );
}
