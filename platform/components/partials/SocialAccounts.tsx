'use client';
/* AIC Creator Platform: social accounts (application, creator onboarding, profile): a Platform, Handle and
   Followers row for each, and "Add another account" adds one more and puts focus on its Platform. */
import { useEffect, useRef, useState } from 'react';
import { Icon } from '@/components/ui/Icon';

export type SocialAccount = { platform: string; handle: string; followers: string };

const PLATFORMS = ['Instagram', 'Facebook', 'TikTok', 'YouTube', 'Other'];

function SocialRow({
  account,
  numeric,
  autoComplete,
  selectRef,
}: {
  account?: SocialAccount;
  numeric: boolean;
  autoComplete: boolean;
  selectRef?: (el: HTMLSelectElement | null) => void;
}) {
  return (
    <div className="m-socialRow">
      <label className="a-field">
        <span className="a-field__label">Platform</span>
        <span className="a-select -field">
          <select ref={selectRef} name="platform" defaultValue={account?.platform}>
            {PLATFORMS.map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
          <Icon name="i-chev" />
        </span>
      </label>
      <label className="a-field">
        <span className="a-field__label">Handle</span>
        <input
          className="a-input"
          name="handle"
          type="text"
          autoComplete={autoComplete ? 'off' : undefined}
          defaultValue={account?.handle}
        />
      </label>
      <label className="a-field">
        <span className="a-field__label">Followers</span>
        <input
          className="a-input"
          name="followers"
          type="text"
          inputMode={numeric ? 'numeric' : undefined}
          defaultValue={account?.followers}
        />
      </label>
    </div>
  );
}

/** `accounts`: the rows already filled in (profile); none means one empty row (a new application) */
export function SocialAccounts({ accounts }: { accounts?: SocialAccount[] }) {
  const [added, setAdded] = useState(0);
  const last = useRef<HTMLSelectElement | null>(null);
  useEffect(() => {
    if (added) last.current?.focus();
  }, [added]);
  const filled = accounts ?? [];
  return (
    <>
      <div className="m-socials">
        {filled.map((a, i) => (
          <SocialRow key={'a' + i} account={a} numeric={false} autoComplete={false} />
        ))}
        {!accounts && <SocialRow numeric autoComplete />}
        {Array.from({ length: added }, (_v, i) => (
          <SocialRow
            key={'n' + i}
            numeric
            autoComplete
            selectRef={
              i === added - 1
                ? (el) => {
                    last.current = el;
                  }
                : undefined
            }
          />
        ))}
      </div>
      <button className="a-link m-linkBtn" type="button" onClick={() => setAdded((n) => n + 1)}>
        <Icon name="i-plus" />
        Add another account
      </button>
    </>
  );
}
