/* AIC Creator Platform: the brand chrome: skip link, the sidebar (a drawer under 1025), the admin-view banner,
   and the top bar with search, the date range, notifications and account. */
import { Img } from '@/components/media/Img';
import { Icon } from '@/components/ui/Icon';
import type { BrandChromeData, SearchIndex } from '@/lib/types';
import { Suggestions, Wordmark } from './ChromeParts';
import { DrawerAside, DrawerOpen, DrawerScrim } from './Drawer';
import { NavLink } from './NavLink';
import { Bell, NoteLists } from './Notifications';
import { AppTop, Panel, PanelScrim, PanelTrigger } from './Panels';
import { RangeOptions, TopBarRange } from './RangePanel';
import { SearchPanelBody } from './SearchPanel';
import { Sprite } from './Sprite';
import { AdminViewBanner } from './Status';

const SEARCH = 'Search creators, campaigns and links';

export function BrandChrome({ search, chrome }: { search: SearchIndex; chrome: BrandChromeData }) {
  const d = chrome.days;
  const link = (href: string, icon: string, label: string, count?: number) => (
    <NavLink className="m-sideNav__link" href={href}>
      <Icon name={icon} />
      {label}
      {count !== undefined && <span className="m-sideNav__count">{count}</span>}
    </NavLink>
  );
  return (
    <>
      <Sprite />
      <a className="a-skip" href="#main">
        Skip to content
      </a>
      <DrawerScrim />
      <DrawerAside label="Brand">
        <Wordmark href="/brand" className="o-appSide__brand" />
        <div className="m-workspace">
          <span className="m-workspace__tile u-onLight" aria-hidden="true">
            {chrome.brand.initials}
          </span>
          <span className="m-workspace__name">{chrome.brand.name}</span>
          <span className="m-workspace__role">Brand</span>
        </div>
        <nav className="m-sideNav" aria-label="Main">
          {link('/brand', 'i-home', 'Overview')}
          {link('/brand/campaigns', 'i-flag', 'Campaigns', chrome.counts.campaigns)}
          {link('/brand/creators', 'i-users', 'Creators', chrome.counts.creators)}
          {link('/brand/placements', 'i-split', 'Placements')}
          {link('/brand/links', 'i-link', 'Tracking links', chrome.counts.links)}
          <hr className="m-sideNav__sep" />
          {link('/brand/reports', 'i-file', 'Reports')}
          {link('/brand/settings', 'i-gear', 'Settings')}
          <hr className="m-sideNav__sep" />
          <p className="m-sideNav__group">Live campaigns</p>
          {chrome.campaigns.map((c) => (
            <a key={c.id} className="m-sideNav__link -two" href={'/brand/campaigns#' + c.id}>
              <span>{c.name}</span>
              <small>{c.creators + ' creators, ends ' + c.endsOn}</small>
            </a>
          ))}
        </nav>
        <div className="o-appSide__foot">
          <i className="a-live" aria-hidden="true" />
          <span>
            Amazon Ads connected<small>{'Synced ' + chrome.syncedAgo}</small>
          </span>
        </div>
      </DrawerAside>
      <AdminViewBanner>
        <p>{"You're viewing " + chrome.brand.name + ' as an admin.'}</p>
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- plain anchor on purpose: every route loads in full (Home's load sequence runs from the head script) */}
        <a className="a-button -secondary -sm" href="/admin/brands">
          Back to all brands
        </a>
      </AdminViewBanner>
      <AppTop>
        <DrawerOpen />
        <Wordmark href="/brand" className="o-appTop__brand" full={false} />
        <PanelTrigger panel="panel-search" className="o-appTop__search">
          <Icon name="i-search" />
          {SEARCH}
        </PanelTrigger>
        <div className="o-appTop__end">
          <span className="o-appTop__sync">
            <i className="a-live" aria-hidden="true" />
            {'Synced ' + chrome.syncedAgo}
          </span>
          <TopBarRange />
          <PanelTrigger panel="panel-search" className="a-iconButton o-appTop__searchIcon" aria-label={SEARCH}>
            <Icon name="i-search" />
          </PanelTrigger>
          <Bell notes={chrome.notes} />
          <PanelTrigger panel="panel-account" className="o-appTop__me" aria-label="Your account">
            <Img src={chrome.me.photo!} alt="" className="a-avatar" sizes="32px" loading="eager" />
          </PanelTrigger>
        </div>
        {/* copy.md, 2c update: brand overview search panel */}
        <Panel id="panel-search" title="Search" className="-search">
          <SearchPanelBody index={search} placeholder={SEARCH}>
            <p className="m-search__line">Type a creator&apos;s name or handle, a campaign or a placement.</p>
            <Suggestions groups={chrome.suggest} />
          </SearchPanelBody>
        </Panel>
        <Panel id="panel-notes" title="Notifications" className="-notes">
          <NoteLists notes={chrome.notes} />
        </Panel>
        <Panel id="panel-account" title="Your account" className="-account">
          <div className="m-account__who">
            <Img src={chrome.me.photo!} alt="" className="a-avatar" sizes="40px" />
            <p>
              {chrome.me.name}
              <small>{chrome.me.sub}</small>
            </p>
          </div>
          <ul className="m-account__list">
            <li>
              <a className="m-account__row" href="/brand/settings">
                Amazon connection
              </a>
            </li>
            <li>
              <a className="m-account__row" href="/brand/settings#team">
                Team
              </a>
            </li>
            <li>
              <a className="m-account__row" href="/brand/reports">
                Email reports
              </a>
            </li>
          </ul>
          <hr className="m-account__sep" />
          <a className="m-account__row" href="/sign-in">
            Sign out
          </a>
        </Panel>
        <Panel id="panel-range" title="Date range" className="-range">
          <RangeOptions foot={'Days from ' + d[chrome.finalDays] + ' on are still settling.'} />
        </Panel>
      </AppTop>
      <PanelScrim />
    </>
  );
}

/** the three date ranges the brand screens offer, from the chrome's days */
export function brandRanges(chrome: BrandChromeData) {
  const d = chrome.days;
  const last = d[d.length - 1];
  return [7, 14, 30].map((n) => ({ days: n, label: 'Last ' + n + ' days', dates: d[d.length - n] + ' to ' + last }));
}
