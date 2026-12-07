/* AIC Creator Platform: GET /api/v1/campaigns, the key's brand's campaigns (build/backend/api.md). */
import { apiGet } from '../_lib/http';
import { listCampaigns } from '../_lib/queries';

export const dynamic = 'force-dynamic';

export const GET = apiGet('campaigns', ({ brandId, query }) => listCampaigns(brandId, query));
