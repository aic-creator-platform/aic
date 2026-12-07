'use client';
/* AIC Creator Platform: the Amazon Ads profile picker (brand settings and brand onboarding). The profile select
   sends the profile id (advertiser_profile); when the chosen profile holds several advertisers (vendors) an
   advertiser select follows (advertiser). The choices come from listProfilesFor, Amazon's live list. */
import { useState } from 'react';
import { Icon } from '@/components/ui/Icon';

export interface ProfileOption {
  id: string;
  name: string;
  countryCode: string;
  advertisers: { id: string; name: string }[] | null;
}

export function AmazonProfileFields({ profiles, idPrefix }: { profiles: ProfileOption[]; idPrefix: string }) {
  const [profile, setProfile] = useState(profiles[0]?.id ?? '');
  const chosen = profiles.find((p) => p.id === profile) ?? null;
  return (
    <>
      <div className="a-field">
        <label className="a-field__label" htmlFor={idPrefix + '-prof'}>
          Advertiser profile
        </label>
        <span className="a-select -field">
          <select
            id={idPrefix + '-prof'}
            name="advertiser_profile"
            value={profile}
            onChange={(e) => setProfile(e.target.value)}
          >
            {profiles.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name + ', ' + p.countryCode}
              </option>
            ))}
          </select>
          <Icon name="i-chev" />
        </span>
      </div>
      {chosen?.advertisers && chosen.advertisers.length > 1 && (
        <div className="a-field">
          <label className="a-field__label" htmlFor={idPrefix + '-adv'}>
            Advertiser
          </label>
          <span className="a-select -field">
            <select id={idPrefix + '-adv'} name="advertiser" key={chosen.id}>
              {chosen.advertisers.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
            <Icon name="i-chev" />
          </span>
        </div>
      )}
    </>
  );
}
