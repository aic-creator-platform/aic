/* AIC Creator Platform: what each kind of background job does. Kept apart from jobs.ts so the queue itself imports
   nothing heavy; slices add their kinds here (amazon.sync, statements.run, reports.weekly...). */
import 'server-only';
import { deliverDiscord, type DiscordMessage } from './discord';
import { deliverEmail, type Email } from './email';
import type { JobHandler } from './jobs';
import { openPayload } from './payload';
import { AMAZON_JOBS } from './amazon/jobs';
import { META_JOBS } from './meta/jobs';
import { MONEY_JOBS } from './money/jobs';
import { REPORT_JOBS } from './reports/jobs';

export const JOB_HANDLERS: Record<string, JobHandler> = {
  ...AMAZON_JOBS,
  ...META_JOBS,
  ...MONEY_JOBS,
  ...REPORT_JOBS,
  'email.send': async (payload, { jobId }) => deliverEmail(await openPayload<Email>(payload), 'aic-job-' + jobId),
  'discord.send': async (payload) => deliverDiscord(await openPayload<DiscordMessage>(payload)),
};
