/* AIC Creator Platform: GET /api/v1/creators, the creators on the key's brand's campaigns (build/backend/api.md). */
import { apiGet } from '../_lib/http';
import { listCreators } from '../_lib/queries';

export const dynamic = 'force-dynamic';

export const GET = apiGet('creators', ({ brandId, query }) => listCreators(brandId, query));
