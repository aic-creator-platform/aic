/* AIC Creator Platform: sending email. Every email goes through the job queue (lib/server/jobs.ts), so a slow or
   failing provider never slows a request, retries happen on their own, and a sign-in or reset response takes the
   same time whether or not the address has an account.
   Transports: 'resend' (Resend's HTTPS API, no SDK) or 'log' (development only: writes each email to .outbox/ as an
   HTML file instead of sending it, so links never land in the server log). */
import 'server-only';
import { env } from './env';

export interface Email {
  to: string;
  subject: string;
  /** plain text version, always sent */
  text: string;
  html: string;
}

/** `idempotencyKey` stops a retry after a timeout from sending the same email twice (Resend keeps it 24 hours) */
export async function deliverEmail(msg: Email, idempotencyKey?: string): Promise<void> {
  const e = env();
  if (e.EMAIL_TRANSPORT === 'resend') {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: 'Bearer ' + e.RESEND_API_KEY,
        'Content-Type': 'application/json',
        ...(idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : {}),
      },
      body: JSON.stringify({ from: e.EMAIL_FROM, to: [msg.to], subject: msg.subject, text: msg.text, html: msg.html }),
      signal: AbortSignal.timeout(15_000),
    });
    if (!res.ok) throw new Error('Resend answered ' + res.status);
    return;
  }
  const { mkdir, writeFile } = await import('node:fs/promises');
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const slug = msg.subject
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .slice(0, 40);
  await mkdir('.outbox', { recursive: true });
  await writeFile(
    `.outbox/${stamp}-${slug}.html`,
    `<!-- to: ${escapeHtml(msg.to)} | subject: ${escapeHtml(msg.subject)} -->\n${msg.html}`,
  );
}

export function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
}

/* ---- the plain transactional emails (reports have their own templates) ---- */

function layout(title: string, lines: string[], button?: { label: string; href: string }): string {
  const body = lines.map((l) => `<p style="margin:0 0 16px;font-size:15px;line-height:24px;color:#2b3045">${l}</p>`);
  const cta = button
    ? `<p style="margin:24px 0"><a href="${escapeHtml(button.href)}" style="display:inline-block;padding:12px 22px;border-radius:999px;background:#0e1752;color:#ffffff;font-weight:600;text-decoration:none">${escapeHtml(button.label)}</a></p>`
    : '';
  return `<!doctype html><html><body style="margin:0;background:#f4f6fb;font-family:Arial,Helvetica,sans-serif">
<div style="max-width:560px;margin:0 auto;padding:32px 24px">
<p style="margin:0 0 24px;font-weight:700;letter-spacing:.08em;color:#0e1752">AIC</p>
<div style="background:#ffffff;border-radius:16px;padding:32px">
<h1 style="margin:0 0 16px;font-size:22px;line-height:30px;color:#0e1752">${escapeHtml(title)}</h1>
${body.join('\n')}${cta}
</div>
<p style="margin:24px 0 0;font-size:12px;color:#7a8199">AIC Creator Platform</p>
</div></body></html>`;
}

export function resetPasswordEmail(to: string, url: string): Email {
  return {
    to,
    subject: 'Reset your AIC password',
    text: `Someone asked to reset the password for this email on AIC.\n\nSet a new password: ${url}\n\nThe link works once, for an hour. If it wasn't you, ignore this email: your password stays the same.`,
    html: layout(
      'Reset your password',
      [
        'Someone asked to reset the password for this email on AIC.',
        "The link works once, for an hour. If it wasn't you, ignore this email: your password stays the same.",
      ],
      { label: 'Set a new password', href: url },
    ),
  };
}

export function inviteEmail(to: string, opts: { who: string; what: string; url: string; days: number }): Email {
  return {
    to,
    subject: opts.who + ' invited you to AIC',
    text: `${opts.who} invited you to ${opts.what} on AIC.\n\nAccept and set your password: ${opts.url}\n\nThe link works for ${opts.days} days.`,
    html: layout(
      'You’re invited to AIC',
      [
        escapeHtml(opts.who) + ' invited you to ' + escapeHtml(opts.what) + ' on AIC.',
        'The link works for ' + opts.days + ' days.',
      ],
      { label: 'Accept the invite', href: opts.url },
    ),
  };
}

export function noticeEmail(
  to: string,
  subject: string,
  lines: string[],
  button?: { label: string; href: string },
): Email {
  return {
    to,
    subject,
    text: lines.join('\n\n') + (button ? '\n\n' + button.label + ': ' + button.href : ''),
    html: layout(subject, lines.map(escapeHtml), button),
  };
}
