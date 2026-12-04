/* AIC Creator Platform: a campaign's brief and rules as a text file, the "Brief and rules" download on its page. */
import { getCampaignBrief } from '@/lib/data';

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const b = await getCampaignBrief((await params).id);
  if (!b) return new Response('Not found', { status: 404 });
  const text = [
    b.name + ', ' + b.brand,
    b.product.name + '. ' + b.startsOn + ' to ' + b.endsOn + '.',
    '',
    'Brief',
    b.brief,
    '',
    'Do',
    ...b.dos.map((d) => '- ' + d),
    '',
    "Don't",
    ...b.donts.map((d) => '- ' + d.replace(/^Don't /, '')),
    '',
    'What to post',
    ...b.deliverables.map((d) => '- ' + d),
    '',
  ].join('\n');
  return new Response(text, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Content-Disposition': 'attachment; filename="' + b.id + '-brief.txt"',
    },
  });
}
