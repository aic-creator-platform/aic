/* AIC Creator Platform: the creator chrome: skip link, the sidebar (from 1025), the top bar with notifications and
   account, and the bottom tab bar at 390. */
import { Img } from '@/components/media/Img';
import { Icon } from '@/components/ui/Icon';
import type { CreatorChromeData } from '@/lib/types';
import { Wordmark } from './ChromeParts';
import { NavLink } from './NavLink';
import { Bell, NoteLists } from './Notifications';
import { AppTop, Panel, PanelScrim, PanelTrigger } from './Panels';
import { Sprite } from './Sprite';

const TABS: [string, string, string][] = [
  ['/creator', 'i-home', 'Home'],
  ['/creator/links', 'i-link', 'Links'],
  ['/creator/statements', 'i-file', 'Statements'],
  ['/creator/profile', 'i-user', 'Profile'],
];

export function CreatorChrome({ chrome }: { chrome: CreatorChromeData }) {
  return (
    <>
      <Sprite />
      <a className="a-skip" href="#main">
        Skip to content
      </a>
      <aside className="u-onNavy o-appSide -tabsOnPhone" aria-label="Creator">
        <Wordmark href="/creator" className="o-appSide__brand" />
        <div className="m-workspace">
          <span className="m-workspace__tile u-onLight" aria-hidden="true">
            {chrome.me.initials}
          </span>
          <span className="m-workspace__name">{chrome.me.name}</span>
          <span className="m-workspace__role">Creator</span>
        </div>
        <nav className="m-sideNav" aria-label="Main">
          {TABS.map(([href, icon, label]) => (
            <NavLink key={href} className="m-sideNav__link" href={href}>
              <Icon name={icon} />
              {label}
              {href === '/creator/links' && <span className="m-sideNav__count">{chrome.linkCount}</span>}
            </NavLink>
          ))}
          <hr className="m-sideNav__sep" />
          <p className="m-sideNav__group">Campaigns</p>
          {chrome.campaigns.map((c) => (
            <a key={c.href} className="m-sideNav__link -two" href={c.href}>
              <span>{c.name}</span>
              <small>{c.sub}</small>
            </a>
          ))}
        </nav>
        <div className="o-appSide__foot">
          <i className="a-live" aria-hidden="true" />
          <span>
            Links live<small>{'Synced ' + chrome.syncedAgo}</small>
          </span>
        </div>
      </aside>
      <AppTop>
        <Wordmark href="/creator" className="o-appTop__brand" full={false} />
        <div className="o-appTop__end">
          <span className="o-appTop__sync">
            <i className="a-live" aria-hidden="true" />
            {'Synced ' + chrome.syncedAgo}
          </span>
          <Bell notes={chrome.notes} />
          <PanelTrigger panel="panel-account" className="o-appTop__me" aria-label="Your account">
            <Img src={chrome.me.photo} alt="" className="a-avatar" sizes="32px" loading="eager" />
          </PanelTrigger>
        </div>
        {/* copy.md, 2c update: creator home notifications panel */}
        <Panel id="panel-notes" title="Notifications" className="-notes">
          <NoteLists notes={chrome.notes} />
        </Panel>
        <Panel id="panel-account" title="Your account" className="-account">
          <div className="m-account__who">
            <Img src={chrome.me.photo} alt="" className="a-avatar" sizes="40px" />
            <p>
              {chrome.me.name}
              <small>{chrome.me.sub}</small>
            </p>
          </div>
          <ul className="m-account__list">
            <li>
              <a className="m-account__row" href="/creator/profile">
                Your profile
              </a>
            </li>
            <li>
              <a className="m-account__row" href="/creator/profile#payout">
                Payout details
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
      <nav className="o-appTabs" aria-label="Main">
        {TABS.map(([href, icon, label]) => (
          <NavLink key={href} className="o-appTabs__tab" href={href}>
            <Icon name={icon} />
            {label}
          </NavLink>
        ))}
      </nav>
    </>
  );
}
