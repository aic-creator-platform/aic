'use client';
/* AIC Creator Platform: the subscription hook's endpoint, saved through saveSubscriptionEndpoint. */
import { useRef } from 'react';
import { SaveButton } from '@/components/ui/SaveButton';
import { saveSubscriptionEndpoint } from '@/lib/actions/forms';

export function SubscriptionHook({ url }: { url: string }) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <div className="o-settings__section">
      <div className="a-field">
        <label className="a-field__label" htmlFor="sub-url">
          Endpoint URL
        </label>
        <input
          ref={input}
          className="a-input"
          id="sub-url"
          name="subscription_endpoint_url"
          type="url"
          defaultValue={url}
        />
      </div>
      {/* CLIENT COPY REQUIRED: the confirmation after "Send a test event"; the button joins Save once that line exists */}
      <div className="m-card__actions">
        <SaveButton
          className="a-button -primary"
          action={saveSubscriptionEndpoint}
          fields={() => ({ subscription_endpoint_url: input.current?.value ?? '' })}
        >
          Save
        </SaveButton>
      </div>
    </div>
  );
}
