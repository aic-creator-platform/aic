import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { CampaignMedia } from '@/components/media/CampaignMedia';
import { CampaignHead } from '@/components/partials/CampaignHead';
import { PageOf, Paged, Pager } from '@/components/table/Paged';
import { QuietTable } from '@/components/table/QuietTable';
import { StaticPager } from '@/components/table/StaticPager';
import { brandCreatorSheet } from '@/components/table/sheets';
import { HashView, HashViews } from '@/components/ui/HashViews';
import { Tab, TabPanel, Tabs } from '@/components/ui/Tabs';
import type { MediaData } from '@/lib/media';
import type { CampaignDetail, TableData } from '@/lib/types';
import {
  getBrand,
  getMediaData,
  listCampaignDetails,
  listCampaignCreators,
  listCampaignLinks,
  listCampaignPlacements,
  listCampaignProducts,
  listCampaigns,
} from '@/lib/data';
import type { CampaignId } from '@/lib/data/brand';
import { STANDIN } from '@/lib/routes';

export async function generateMetadata(): Promise<Metadata> {
  const brand = await getBrand(STANDIN.brandId);
  return {
    title: 'Campaigns, ' + brand.name + ': AIC Creator Platform',
    description: brand.name + "'s campaigns, creators and sales.",
    robots: { index: false },
  };
}

/** "1 to 20 of 54": the first page of a campaign's links */
const firstPage = (total: number) => '1 to ' + Math.min(20, total) + ' of ' + total;

const PLACEMENT_COLS =
  'Placement:lead|Clicks:num|Purchases:num|Final sales:money|Settling:settle|Sales per click:money';
const SUFFIX_COLS = 'Creator:lead|Placement:text|Suffix=Link:suffix|Clicks:num|Purchases:num|Final sales:money';

/** one campaign's detail: its head, then Creators, Placements and Tracking links tabs. `p` names the ids (w, h, r). */
async function CampaignView({
  c,
  p,
  avatar,
  creatorsCols,
  allplaces,
  links,
  caption,
  media,
}: {
  media: MediaData;
  c: CampaignDetail;
  p: string;
  avatar: 'portrait' | 'initials';
  creatorsCols: string;
  allplaces?: string;
  links: ReactNode;
  caption?: string;
}) {
  const id = c.id as CampaignId;
  const [creators, placements, sheet] = await Promise.all([
    listCampaignCreators(id),
    listCampaignPlacements(id),
    brandCreatorSheet(c.name),
  ]);
  const t = (k: string) => 't-' + p + k;
  return (
    <HashView name={c.id}>
      <CampaignHead c={c} />
      <Tabs ids={[t('c'), t('m'), t('p'), t('l')]} hash={false}>
        <div className="m-tabs" role="tablist" aria-label={c.name}>
          <Tab id={t('c')} panel={'p-' + p + 'c'} className="m-tabs__tab">
            Creators
          </Tab>
          <Tab id={t('m')} panel={'p-' + p + 'm'} className="m-tabs__tab">
            Media
          </Tab>
          <Tab id={t('p')} panel={'p-' + p + 'p'} className="m-tabs__tab">
            Placements
          </Tab>
          <Tab id={t('l')} panel={'p-' + p + 'l'} className="m-tabs__tab">
            Tracking links
          </Tab>
        </div>
        <TabPanel className="m-tabPanel" id={'p-' + p + 'c'} tab={t('c')}>
          <QuietTable
            data={creators}
            label={c.name + ' creators'}
            sub="Handle"
            avatar={avatar}
            sheet={sheet}
            cards="Creator|Final sales|Settling"
            allplaces={allplaces}
            cols={creatorsCols}
          />
        </TabPanel>
        <TabPanel className="m-tabPanel" id={'p-' + p + 'm'} tab={t('m')}>
          <CampaignMedia data={media} campaign={c.name} />
        </TabPanel>
        <TabPanel className="m-tabPanel" id={'p-' + p + 'p'} tab={t('p')}>
          <QuietTable data={placements} label={c.name + ' placements'} caption={caption} cols={PLACEMENT_COLS} />
        </TabPanel>
        <TabPanel className="m-tabPanel" id={'p-' + p + 'l'} tab={t('l')}>
          {links}
        </TabPanel>
      </Tabs>
    </HashView>
  );
}

export default async function Page() {
  const [campaigns, products, [wg, hs, rl], media] = await Promise.all([
    listCampaigns(STANDIN.brandId),
    listCampaignProducts(STANDIN.brandId),
    listCampaignDetails(STANDIN.brandId),
    getMediaData(STANDIN.brandId),
  ]);
  const [wgLinks, hsLinks1, hsLinks2, rlLinks]: TableData[] = await Promise.all([
    listCampaignLinks(wg.id as CampaignId),
    listCampaignLinks(hs.id as CampaignId, 1),
    listCampaignLinks(hs.id as CampaignId, 2),
    listCampaignLinks(rl.id as CampaignId),
  ]);
  const hsPages = [firstPage(hs.links), '21 to ' + hs.links + ' of ' + hs.links];
  return (
    <main className="o-appMain" id="main" tabIndex={-1}>
      <div className="t-app t-brandCampaigns">
        <div className="o-appCol">
          <HashViews names={[wg.id, hs.id, rl.id]}>
            <HashView name="list" fallback>
              <div className="o-pageHead">
                <h1 className="u-title">Campaigns</h1>
              </div>
              <div className="m-gapS" />
              {/* each row opens its campaign; at 390 the rows stack as cards (checkpoint 3 a2) */}
              <div className="m-campList">
                <QuietTable
                  data={campaigns}
                  label="Campaigns"
                  rowid="1"
                  hash
                  join={{ data: products, match: 'Campaign', photo: 'Photo', line: 'Product line' }}
                  photos={hs.name + '>' + hs.product.src.replace(/\.jpg$/, '')}
                  photocls={wg.name + '>-top'}
                  thumbsizes="(max-width: 640px) 40px, (max-width: 1024px) 44px, 380px"
                  unit="Creators> creators"
                  arialabel="[Campaign], [Status], [Creators] creators, [Dates], final sales [Final sales], [Settling] settling"
                  cols="Campaign:lead|Creators:num|Dates:meta|Final sales:money|Settling:settle|Status:pill"
                />
              </div>
            </HashView>
            <CampaignView
              media={media}
              c={wg}
              p="w"
              avatar="portrait"
              creatorsCols="Creator:person|Placements:places|Clicks:num|Purchases:num|Final sales:money|Settling:settle|Form:form"
              links={
                <>
                  <QuietTable
                    data={wgLinks}
                    label={wg.name + ' tracking links'}
                    cols="Creator:lead|Placement:text|Link:link|Clicks:num|Purchases:num|Final sales:money"
                  />
                  <StaticPager label={firstPage(wg.links)} />
                </>
              }
            />
            <CampaignView
              media={media}
              c={hs}
              p="h"
              avatar="portrait"
              allplaces="Placements@1"
              creatorsCols="Creator:person|Clicks:num|Purchases:num|Final sales:money|Settling:settle|Form:form"
              links={
                <Paged count={2}>
                  <div>
                    <PageOf index={0}>
                      <QuietTable
                        data={hsLinks1}
                        label={hs.name + ' tracking links, ' + hsPages[0]}
                        linkbase={hs.linkBase}
                        cols={SUFFIX_COLS}
                      />
                    </PageOf>
                    <PageOf index={1}>
                      <QuietTable
                        data={hsLinks2}
                        label={hs.name + ' tracking links, ' + hsPages[1]}
                        linkbase={hs.linkBase}
                        cols={SUFFIX_COLS}
                      />
                    </PageOf>
                    <Pager labels={hsPages} />
                  </div>
                </Paged>
              }
            />
            <CampaignView
              media={media}
              c={rl}
              p="r"
              avatar="initials"
              allplaces="Placements@1"
              creatorsCols="Creator:person|Clicks:num|Purchases:num|Final sales:money|Settling:settle|Form:form"
              caption={
                'Sales per click counts final sales only, and only ' +
                rl.finalSoFar!.join(' and ') +
                ' are final so far.'
              }
              links={
                <>
                  <QuietTable
                    data={rlLinks}
                    label={rl.name + ' tracking links'}
                    linkbase={rl.linkBase}
                    cols={SUFFIX_COLS}
                  />
                  <StaticPager label={firstPage(rl.links)} />
                </>
              }
            />
          </HashViews>
        </div>
      </div>
    </main>
  );
}
