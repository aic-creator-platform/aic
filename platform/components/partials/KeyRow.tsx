'use client';
/* AIC Creator Platform: one API key, masked to its last four characters. Reveal and Copy first ask for the
   password again in a small dialog (R04); the key then shows for 60 seconds, is forgotten, and the next Reveal or
   Copy asks again. Revoke asks first (the revoke-key dialog) and the row leaves once it is revoked. */
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useToast } from '@/components/providers/ToastProvider';
import { Dialog, DialogClose, DialogX } from '@/components/ui/Dialog';
import { DialogOpen, useDialogDone } from '@/components/ui/Dialogs';
import { revealApiKey } from '@/lib/actions/forms';
import { copyText } from '@/lib/client/files';
import { COPY_FAIL } from '@/lib/hooks/useCopyToClipboard';

const SHOWN_MS = 60_000;

export function KeyRow({ name, tail, meta }: { name: string; tail: string; meta: string }) {
  const toast = useToast();
  const revoked = useDialogDone('revoke-key', name);
  /* the full key, held only for the 60 seconds after the password */
  const [full, setFull] = useState<string | null>(null);
  const [shown, setShown] = useState(false);
  const [asking, setAsking] = useState<'reveal' | 'copy' | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const timer = useRef(0);
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-');

  useEffect(() => () => window.clearTimeout(timer.current), []);

  function hold(key: string) {
    setFull(key);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      setFull(null);
      setShown(false);
    }, SHOWN_MS);
  }

  async function copy(key: string) {
    toast((await copyText(key)) ? 'Copied. The key hides again in 60 seconds.' : COPY_FAIL);
  }

  async function confirm(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const password = String(new FormData(e.currentTarget).get('password') ?? '');
    if (!password.trim()) {
      setError('Enter your password.');
      return;
    }
    setBusy(true);
    let answer: Awaited<ReturnType<typeof revealApiKey>>;
    try {
      answer = await revealApiKey({ name, password });
    } catch {
      answer = { ok: false, error: "That didn't go through. Try again." };
    }
    setBusy(false);
    if (!answer.ok) {
      setError(answer.error);
      return;
    }
    const intent = asking;
    setAsking(null);
    setError('');
    hold(answer.key);
    if (intent === 'copy') await copy(answer.key);
    else setShown(true);
  }

  return (
    <div className="m-keyRow" hidden={revoked}>
      <p className="m-keyRow__name">
        {name}
        <small>{meta}</small>
      </p>
      <p>
        <code className="m-keyRow__val">{shown && full ? full : 'aic_live_••••' + tail}</code>
        {shown && full && <small className="m-keyRow__timer">Hides again in 60 seconds</small>}
      </p>
      <div className="m-keyRow__acts">
        <button
          className="a-button -secondary -sm"
          type="button"
          aria-pressed={shown && full ? 'true' : 'false'}
          onClick={() => (full ? setShown(!shown) : setAsking('reveal'))}
        >
          {shown && full ? 'Hide' : 'Reveal'}
          <span className="sr-only">{' ' + name}</span>
        </button>
        <button
          className="a-button -secondary -sm"
          type="button"
          onClick={() => (full ? copy(full) : setAsking('copy'))}
        >
          Copy<span className="sr-only">{' ' + name}</span>
        </button>
        <DialogOpen dialog="revoke-key" subject={name} className="a-button -secondary -sm">
          Revoke<span className="sr-only">{' ' + name}</span>
        </DialogOpen>
      </div>
      <Dialog
        className="m-dialog m-keyAuth"
        id={'key-auth-' + slug}
        aria-labelledby={'key-auth-' + slug + '-title'}
        open={asking !== null}
        onClose={() => {
          setAsking(null);
          setError('');
        }}
      >
        <form noValidate onSubmit={confirm}>
          <div className="m-dialog__head">
            <h2 className="m-dialog__title" id={'key-auth-' + slug + '-title'}>
              Enter your password
            </h2>
            <DialogX />
          </div>
          <div className="m-dialog__body">
            <p>
              {(asking === 'copy' ? 'To copy ' : 'To see ') +
                name +
                ', confirm it is you. The key shows for 60 seconds, and the reveal is logged.'}
            </p>
            <div className="a-field">
              <label className="a-field__label" htmlFor={'key-pw-' + slug}>
                Password
              </label>
              <input
                className="a-input"
                id={'key-pw-' + slug}
                name="password"
                type="password"
                autoComplete="current-password"
                aria-invalid={error ? 'true' : undefined}
                aria-describedby={'key-pw-' + slug + '-err'}
              />
              <p className="a-field__error" id={'key-pw-' + slug + '-err'} role="alert">
                {error}
              </p>
            </div>
          </div>
          <div className="m-dialog__foot">
            <DialogClose className="a-button -secondary">Cancel</DialogClose>
            <button className="a-button -primary" type="submit" disabled={busy}>
              {asking === 'copy' ? 'Copy key' : 'Show key'}
            </button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
