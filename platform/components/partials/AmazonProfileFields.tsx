'use client';
/* AIC Creator Platform: the Amazon Ads profile picker (brand settings and brand onboarding). The profile select
   sends the profile id (advertiser_profile); when the chosen profile holds several advertisers (vendors) an
   advertiser select follows (advertiser). The choices come from listProfilesFor, Amazon's live list. */
import { useState } from 'react';
import { Dropdown } from '@/components/ui/Dropdown';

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
        <Dropdown
          id={idPrefix + '-prof'}
          name="advertiser_profile"
          value={profile}
          onChange={setProfile}
          options={profiles.map((p) => ({ value: p.id, label: p.name + ', ' + p.countryCode }))}
        />
      </div>
      {chosen?.advertisers && chosen.advertisers.length > 1 && (
        <div className="a-field">
          <label className="a-field__label" htmlFor={idPrefix + '-adv'}>
            Advertiser
          </label>
          <Dropdown
            id={idPrefix + '-adv'}
            name="advertiser"
            key={chosen.id}
            options={chosen.advertisers.map((a) => ({ value: a.id, label: a.name }))}
          />
        </div>
      )}
    </>
  );
}
