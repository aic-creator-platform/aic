/* AIC Creator Platform: GET /api/v1/metrics?from=&to=&group=day|creator|placement|campaign, the key's brand's daily
   Amazon figures summed by the group, with final and still-settling sales (build/backend/api.md). */
import { apiGet } from '../_lib/http';
import { getMetrics } from '../_lib/queries';

export const dynamic = 'force-dynamic';

export const GET = apiGet('metrics', ({ brandId, query }) => getMetrics(brandId, query));
