import type { Metadata } from 'next';
import { Icon } from '@/components/ui/Icon';
import { PageOf, Paged, Pager } from '@/components/table/Paged';
import { QuietTable } from '@/components/table/QuietTable';
import { brandCreatorSheet } from '@/components/table/sheets';
import { TableBox, TableSearch } from '@/components/table/TableBox';
import { getBrand, getReportingPeriod, listBrandCreators } from '@/lib/data';
import { pageLabel, rangeLabel } from '@/lib/format';
import { STANDIN } from '@/lib/routes';

export async function generateMetadata(): Promise<Metadata> {
  const brand = await getBrand(STANDIN.brandId);
  return {
    title: 'Creators, ' + brand.name + ': AIC Creator Platform',
    description: 'Every creator working with ' + brand.name + ', ranked by sales.',
    robots: { index: false },
  };
}

export default async function Page() {
  const [page1, page2, brand, period, sheet] = await Promise.all([
    listBrandCreators(STANDIN.brandId),
    listBrandCreators(STANDIN.brandId, 2),
    getBrand(STANDIN.brandId),
    getReportingPeriod(),
    brandCreatorSheet(),
  ]);
  const labels = [pageLabel(brand.creatorCount), pageLabel(brand.creatorCount, 2)];
  const common = {
    rowid: 'Handle',
    sheet,
    cards: 'Creator|Final sales|Settling',
    sub: 'Handle',
    avatar: 'portrait',
    allplaces: 'Placements@2',
  } as const;
  return (
    <main className="o-appMain" id="main" tabIndex={-1}>
      <div className="t-app t-brandCreators">
        <TableBox creatorParam="search">
          <Paged count={2}>
            <div className="o-appCol">
              <div className="o-pageHead">
                <h1 className="u-title">Creators</h1>
                <span className="o-pageHead__meta">{rangeLabel(period.days)}</span>
              </div>
              <div className="m-toolbar">
                <label className="a-field -search">
                  <span className="sr-only">Search creators</span>
                  <Icon name="i-search" />
                  <TableSearch className="a-input" placeholder="Search creators" />
                </label>
              </div>
              <PageOf index={0}>
                <QuietTable
                  {...common}
                  data={page1}
                  label={'Creators, ' + labels[0]}
                  cols="Creator:person|Campaigns:text|Clicks:num|Purchases:num|Final sales:money|Settling:settle|Form:form"
                />
              </PageOf>
              <PageOf index={1}>
                <QuietTable
                  {...common}
                  data={page2}
                  label={'Creators, ' + labels[1]}
                  cols="Creator:person|Campaign=Campaigns:text|Clicks:num|Purchases:num|Final sales:money|Settling:settle"
                />
              </PageOf>
              <Pager labels={labels} />
            </div>
          </Paged>
        </TableBox>
      </div>
    </main>
  );
}
