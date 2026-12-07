/* AIC Creator Platform: GET /api/v1/links, the key's brand's tracking links (build/backend/api.md). */
import { apiGet } from '../_lib/http';
import { listLinks } from '../_lib/queries';

export const dynamic = 'force-dynamic';

export const GET = apiGet('links', ({ brandId, query }) => listLinks(brandId, query));
