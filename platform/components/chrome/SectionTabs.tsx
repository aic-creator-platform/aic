'use client';
/* AIC Creator Platform: the section tabs under the top bar and, for a group with several pages, the sub tabs above
   the page (Lens pass, 4 Dec). Links move inside the app without a full reload, and Next prefetches them, so a tab
   opens at once. The lit tab follows the path (nav.ts decides which routes belong to it). */
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { Icon } from '@/components/ui/Icon';
import { cx } from '@/lib/cx';
import { inTab, type SectionTab } from './nav';

function usePath() {
  return usePathname().replace(/\/$/, '') || '/';
}

export function SectionTabs({ tabs, home, label = 'Sections' }: { tabs: SectionTab[]; home: string; label?: string }) {
  const path = usePath();
  const row = useRef<HTMLUListElement>(null);
  /* on a phone the row scrolls sideways; keep the lit tab in view */
  useEffect(() => {
    const on = row.current?.querySelector<HTMLElement>('[aria-current]');
    if (on && row.current && row.current.scrollWidth > row.current.clientWidth) {
      row.current.scrollLeft = on.offsetLeft - (row.current.clientWidth - on.offsetWidth) / 2;
    }
  }, [path]);
  return (
    <nav className="o-tabs" aria-label={label}>
      <ul className="o-tabs__row" ref={row}>
        {tabs.map((t) => {
          const on = inTab(t, path, home);
          return (
            <li key={t.href}>
              <Link
                className={cx('o-tabs__tab', on && 'is-on')}
                href={t.href}
                aria-current={on ? (path === t.href ? 'page' : 'true') : undefined}
              >
                <Icon name={t.icon} />
                {t.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export function SubTabs({ tabs, home }: { tabs: SectionTab[]; home: string }) {
  const path = usePath();
  const group = tabs.find((t) => t.sub && inTab(t, path, home));
  if (!group?.sub) return null;
  return (
    <nav className="o-subTabs" aria-label={group.label}>
      <ul className="o-subTabs__row">
        {group.sub.map((s) => {
          const on = path === s.href || path.startsWith(s.href + '/');
          return (
            <li key={s.href}>
              <Link className="o-subTabs__tab" href={s.href} aria-current={on ? 'page' : undefined}>
                {s.label}
                {s.count !== undefined && s.count !== null && <span className="o-subTabs__count">{s.count}</span>}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** the creator's bottom tab bar on phones (kept from the first build: the audit's best mobile pattern) */
export function BottomTabs({ tabs, home }: { tabs: SectionTab[]; home: string }) {
  const path = usePath();
  return (
    <nav className="o-appTabs" aria-label="Main">
      {tabs.map((t) => {
        const on = inTab(t, path, home);
        return (
          <Link
            key={t.href}
            className="o-appTabs__tab"
            href={t.href}
            aria-current={on ? (path === t.href ? 'page' : 'true') : undefined}
          >
            <Icon name={t.icon} />
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}

/** Ctrl K or Cmd K opens search from anywhere, as in Lens */
export function SearchHotkey({ panel = 'panel-search' }: { panel?: string }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        const btn = document.querySelector<HTMLButtonElement>(`.o-bar__search[aria-controls="${panel}"]`);
        if (btn && btn.getAttribute('aria-expanded') !== 'true') btn.click();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [panel]);
  return null;
}
