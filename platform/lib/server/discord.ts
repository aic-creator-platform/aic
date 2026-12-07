/* AIC Creator Platform: Discord notifications (new applications, onboarding steps, failed syncs), sent through the
   job queue to the webhook URL saved in Settings. Mentions are switched off, so a name like "@everyone" typed into
   an application can't ping the server. */
import 'server-only';
import { discordWebhookUrl, getSetting, getSettingSecret } from './settings';

export type DiscordEvent = 'application' | 'step' | 'sync-fail';

export interface DiscordMessage {
  event: DiscordEvent;
  title: string;
  lines: string[];
  url?: string;
}

const COLOUR: Record<DiscordEvent, number> = { application: 0x1093ff, step: 0x5bd39a, 'sync-fail': 0xff8aa0 };

/** `force` sends even when that kind of message is switched off (the Settings test button) */
export async function deliverDiscord(msg: DiscordMessage, opts: { force?: boolean } = {}): Promise<void> {
  const s = await getSetting('discord');
  const wanted = msg.event === 'application' ? s.onApplication : msg.event === 'step' ? s.onStep : s.onSyncFail;
  if (!wanted && !opts.force) return;
  const webhook = await getSettingSecret('discord');
  if (!webhook) return; // not set up yet: nothing to send, not a failure
  // checked again at send time, so a value that reached the database some other way is never called
  if (!discordWebhookUrl.safeParse(webhook).success)
    throw new Error('The saved Discord webhook URL is not a Discord URL');
  const res = await fetch(webhook + '?wait=true', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      allowed_mentions: { parse: [] },
      embeds: [
        {
          title: clip(msg.title, 250),
          description: clip(msg.lines.join('\n'), 3800),
          url: msg.url,
          color: COLOUR[msg.event],
          timestamp: new Date().toISOString(),
        },
      ],
    }),
    redirect: 'error',
    signal: AbortSignal.timeout(10_000),
  });
  if (res.status === 429) throw new Error('Discord rate limit');
  if (!res.ok) throw new Error('Discord answered ' + res.status);
}

function clip(s: string, n: number): string {
  return s.length > n ? s.slice(0, n - 1) + '…' : s;
}
