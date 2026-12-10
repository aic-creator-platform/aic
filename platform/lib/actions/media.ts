'use server';
/* AIC Creator Platform: the words and pictures of the media posts on screen, for a Media screen whose set arrived
   packed (lib/media.ts). Who may see which post is checked in lib/data/media.ts. */
import { z } from 'zod';
import { mediaDetails } from '@/lib/data/media';
import { runAction, type Answer } from '@/lib/server/action';
import type { MediaDetails } from '@/lib/media';
import type { Fields } from './types';

export async function loadMediaDetails(f: Fields): Promise<Answer<{ details: Record<string, MediaDetails> }>> {
  return runAction('loadMediaDetails', z.object({ ids: z.string().max(60 * 37) }), f, async (input) => ({
    details: await mediaDetails(input.ids.split(',').filter(Boolean)),
  }));
}
