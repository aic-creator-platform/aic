/* AIC Creator Platform: the admin chrome: skip link, the sidebar with the brand switcher (a drawer under 1025),
   and the top bar with search, notifications and account. The interactive parts are small client components;
   the rest is rendered here, on the server. */
import { Icon } from '@/components/ui/Icon';
import { groups } from '@/lib/format';
import type { AdminChromeData, SearchIndex } from '@/lib/types';
import { Suggestions, Wordmark } from './ChromeParts';
import { DrawerAside, DrawerOpen, DrawerScrim } from './Drawer';
import { NavLink } from './NavLink';
import { Bell, NoteLists } from './Notifications';
import { AppTop, Panel, PanelScrim, PanelTrigger } from './Panels';
import { SearchPanelBody } from './SearchPanel';
import { Sprite } from './Sprite';
import { SyncSlot } from './Status';
import { Switcher } from './Switcher';

const SEARCH = 'Search brands, creators, campaigns and links';

export function AdminChrome({ search, chrome }: { search: SearchIndex; chrome: AdminChromeData }) {
  const c = chrome.counts;
  const nav: [string, string, string, string | number | null][] = [
    ['/admin', 'i-home', 'Overview', null],
    ['/admin/brands', 'i-store', 'Brands', c.brands],
    ['/admin/creators', 'i-users', 'Creators', c.creators],
    ['/admin/applications', 'i-inbox', 'Applications', c.applications],
    ['/admin/campaigns', 'i-flag', 'Campaigns', c.campaigns],
    ['/admin/links', 'i-link', 'Tracking links', groups(c.links)],
  ];
  const money: [string, string, string][] = [
    ['/admin/commissions', 'i-percent', 'Commission rules'],
    ['/admin/statements', 'i-file', 'Statements and payouts'],
    ['/admin/reports', 'i-mail', 'Reports'],
    ['/admin/analytics', 'i-chart', 'Analytics'],
  ];
  const setup: [string, string, string][] = [
    ['/admin/users', 'i-user', 'Users and roles'],
    ['/admin/sync', 'i-sync', 'Sync monitoring'],
    ['/admin/settings', 'i-gear', 'Settings'],
  ];
  const link = ([href, icon, label, count]: [string, string, string, (string | number | null)?]) => (
    <NavLink key={href} className="m-sideNav__link" href={href}>
      <Icon name={icon} />
      {label}
      {count !== undefined && count !== null && <span className="m-sideNav__count">{count}</span>}
    </NavLink>
  );
  return (
    <>
      <Sprite />
      <a className="a-skip" href="#main">
        Skip to content
      </a>
      <DrawerScrim />
      <DrawerAside label="Admin">
        <Wordmark href="/admin" className="o-appSide__brand" />
        <Switcher
          button={
            <>
              <span className="m-workspace__tile u-onLight" aria-hidden="true">
                AB
              </span>
              <span className="m-workspace__name">All brands</span>
              <span className="m-workspace__role">Admin</span>
              <Icon name="i-chev" className="a-svg m-switch__chev" />
            </>
          }
        >
          <a className="m-switch__item is-on" href="/admin" aria-current="true">
            All brands
            <Icon name="i-check" />
          </a>
          <hr className="m-account__sep" />
          {chrome.brands.map((b) => (
            <a key={b.name} className="m-switch__item" href={b.href}>
              {b.name}
            </a>
          ))}
          <hr className="m-account__sep" />
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- plain anchor on purpose: every route loads in full (Home's load sequence runs from the head script) */}
          <a className="m-switch__item -add" href="/admin/brands#add-brand">
            <Icon name="i-plus" />
            Add brand
          </a>
        </Switcher>
        <nav className="m-sideNav" aria-label="Main">
          {nav.map(link)}
          <hr className="m-sideNav__sep" />
          {money.map(link)}
          <hr className="m-sideNav__sep" />
          {setup.map(link)}
        </nav>
        <a className="o-appSide__foot -fail" href="/admin/sync">
          <i className="a-live -fail" aria-hidden="true" />
          <span>
            {chrome.failedSyncs + (chrome.failedSyncs === 1 ? ' brand failed to sync' : ' brands failed to sync')}
            <small>{'Synced ' + chrome.syncedAgo}</small>
          </span>
        </a>
      </DrawerAside>
      <AppTop>
        <DrawerOpen />
        <Wordmark href="/admin" className="o-appTop__brand" full={false} />
        <PanelTrigger panel="panel-search" className="o-appTop__search">
          <Icon name="i-search" />
          {SEARCH}
        </PanelTrigger>
        <div className="o-appTop__end">
          <SyncSlot className="o-appTop__sync -fail" href="/admin/sync">
            <span className="a-status -fail">Failed</span>Sync failed
          </SyncSlot>
          <PanelTrigger panel="panel-search" className="a-iconButton o-appTop__searchIcon" aria-label={SEARCH}>
            <Icon name="i-search" />
          </PanelTrigger>
          <Bell notes={chrome.notes} />
          <PanelTrigger panel="panel-account" className="o-appTop__me" aria-label="Your account">
            <span className="a-initials -lg" aria-hidden="true">
              {chrome.me.initials}
            </span>
          </PanelTrigger>
        </div>
        {/* copy.md update 2: admin search panel */}
        <Panel id="panel-search" title="Search" className="-search">
          <SearchPanelBody index={search} placeholder={SEARCH}>
            <p className="m-search__line">
              Type a brand, a creator&apos;s name, handle or email, a campaign or a link.
            </p>
            <Suggestions groups={chrome.suggest} />
          </SearchPanelBody>
        </Panel>
        <Panel id="panel-notes" title="Notifications" className="-notes">
          <NoteLists notes={chrome.notes} />
        </Panel>
        <Panel id="panel-account" title="Your account" className="-account">
          <div className="m-account__who">
            <span className="a-initials -xl" aria-hidden="true">
              {chrome.me.initials}
            </span>
            <p>
              {chrome.me.name}
              <small>{chrome.me.sub}</small>
            </p>
          </div>
          <ul className="m-account__list">
            <li>
              <a className="m-account__row" href="/admin/users">
                Your profile
              </a>
            </li>
          </ul>
          <hr className="m-account__sep" />
          <a className="m-account__row" href="/sign-in">
            Sign out
          </a>
        </Panel>
      </AppTop>
      <PanelScrim />
    </>
  );
}
