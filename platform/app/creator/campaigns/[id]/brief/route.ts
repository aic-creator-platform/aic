/* AIC Creator Platform: a campaign's brief and rules as a text file, the "Brief and rules" download on its page.
   Only for the signed-in creator's own campaigns (getCampaignBrief checks), or an admin. */
import { getCampaignBrief } from '@/lib/data';
import { campaignBriefText } from '@/lib/data/journey';
import { getViewer } from '@/lib/server/viewer';

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const v = await getViewer();
  if (!v || (v.role !== 'creator' && v.role !== 'admin')) return new Response('Not found', { status: 404 });
  const b = await getCampaignBrief((await params).id);
  if (!b) return new Response('Not found', { status: 404 });
  const name = b.id.replace(/[^a-z0-9-]/gi, '') || 'campaign';
  return new Response(campaignBriefText(b), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Content-Disposition': 'attachment; filename="' + name + '-brief.txt"',
      'Cache-Control': 'private, no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
