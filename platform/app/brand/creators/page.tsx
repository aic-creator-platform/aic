import type { Metadata } from 'next';
import { Icon } from '@/components/ui/Icon';
import { QuietTable } from '@/components/table/QuietTable';
import { brandCreatorSheet } from '@/components/table/sheets';
import { ExportCsvButton, TableBox, TableSearch, TableSelect } from '@/components/table/TableBox';
import { getBrand, getReportingPeriod, listBrandCreators, listCampaignDetails } from '@/lib/data';
import { rangeLabel } from '@/lib/format';
import { STANDIN } from '@/lib/routes';
import type { TableData } from '@/lib/types';

export async function generateMetadata(): Promise<Metadata> {
  const brand = await getBrand(STANDIN.brandId);
  return {
    title: 'Creators, ' + brand.name + ': AIC Creator Platform',
    description: 'Every creator working with ' + brand.name + ', ranked by sales.',
    robots: { index: false },
  };
}

/** R18, R19: the two pages as one list, so sorting, filters and Export CSV cover all 38 creators and the table
    pages itself (20 a page) after sorting */
function allCreators(page1: TableData, page2: TableData): TableData {
  const at = (t: TableData, h: string) => t.head.indexOf(h);
  const rows = page2.rows.map((r, k) => [
    String(page1.rows.length + k + 1),
    r[at(page2, 'Creator')],
    r[at(page2, 'Handle')],
    r[at(page2, 'Campaign')],
    r[at(page2, 'Clicks')],
    r[at(page2, 'Purchases')],
    r[at(page2, 'Final sales')],
    r[at(page2, 'Settling')],
    '',
  ]);
  return { ...page1, rows: page1.rows.concat(rows) };
}

export default async function Page() {
  const [page1, page2, period, sheet, campaigns] = await Promise.all([
    listBrandCreators(STANDIN.brandId),
    listBrandCreators(STANDIN.brandId, 2),
    getReportingPeriod(),
    brandCreatorSheet(),
    listCampaignDetails(STANDIN.brandId),
  ]);
  return (
    <main className="o-appMain" id="main" tabIndex={-1}>
      <div className="t-app t-brandCreators">
        <TableBox creatorParam="search">
          <div className="o-appCol">
            <div className="o-pageHead">
              <h1 className="u-title">Creators</h1>
              <span className="o-pageHead__meta">{rangeLabel(period.days)}</span>
              <div className="o-pageHead__actions">
                <ExportCsvButton name="haverly-creators" className="a-button -secondary">
                  <Icon name="i-download" />
                  Export CSV
                </ExportCsvButton>
              </div>
            </div>
            <div className="m-toolbar">
              <label className="a-field -search">
                <span className="sr-only">Search creators</span>
                <Icon name="i-search" />
                <TableSearch className="a-input" placeholder="Search creators" />
              </label>
              <label className="a-select">
                <span className="sr-only">Campaign</span>
                <TableSelect name="campaign">
                  <option value="">All campaigns</option>
                  {campaigns.map((c) => (
                    <option key={c.id}>{c.name}</option>
                  ))}
                </TableSelect>
                <Icon name="i-chev" />
              </label>
              <label className="a-select">
                <span className="sr-only">Placement</span>
                <TableSelect name="placement">
                  <option value="">All placements</option>
                  <option>ManyChat</option>
                  <option>Link-in-bio</option>
                  <option>Facebook bio button</option>
                </TableSelect>
                <Icon name="i-chev" />
              </label>
            </div>
            <QuietTable
              rowid="Handle"
              sheet={sheet}
              cards="Creator|Final sales|Settling"
              sub="Handle"
              avatar="portrait"
              allplaces="Placements@2"
              pageSize={20}
              data={allCreators(page1, page2)}
              label="Creators"
              cols="Creator:person|Campaigns:text|Clicks:num|Purchases:num|Final sales:money|Settling:settle|Form:form"
            />
          </div>
        </TableBox>
      </div>
    </main>
  );
}
