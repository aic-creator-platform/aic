'use client';
/* AIC Creator Platform: sync alerts: email someone when a brand's sync fails. */
import { useRef } from 'react';
import { SaveButton } from '@/components/ui/SaveButton';
import { SavedSwitch } from '@/components/ui/SavedSwitch';
import { saveSyncAlerts } from '@/lib/actions/forms';

export function SyncAlerts({ enabled, recipients }: { enabled: boolean; recipients: string }) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <section className="m-card o-alerts" aria-labelledby="al-title">
      <h2 className="o-settings__title" id="al-title">
        Alerts
      </h2>
      <SavedSwitch defaultChecked={enabled}>
        <span className="a-switch__label">Email me when a brand&apos;s sync fails</span>
      </SavedSwitch>
      <div className="a-field">
        <label className="a-field__label" htmlFor="al-to">
          Recipients
        </label>
        <input
          ref={input}
          className="a-input"
          id="al-to"
          name="alert_recipients"
          type="text"
          defaultValue={recipients}
        />
      </div>
      <div className="m-card__actions">
        <SaveButton
          className="a-button -primary"
          action={saveSyncAlerts}
          fields={() => ({ alert_recipients: input.current?.value ?? '' })}
        >
          Save
        </SaveButton>
      </div>
    </section>
  );
}
