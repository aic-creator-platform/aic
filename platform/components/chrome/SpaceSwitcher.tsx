'use client';
/* AIC Creator Platform: the switcher at the left of the top bar (Lens pass, 4 Dec; R29). It names where you are
   (all brands, a brand, a creator) and, for admins, jumps to any brand or campaign: type a few letters to narrow
   the list, arrows move, Enter opens, Esc closes. */
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { Icon } from '@/components/ui/Icon';
import { focusablesIn, useEscape } from '@/lib/hooks/useFocus';

export type SpaceItem = { group: string; label: string; sub?: string; href: string; on?: boolean };

function Face({ initials, name, role }: { initials: string; name: string; role: string }) {
  return (
    <>
      <span className="o-bar__tile u-onLight" aria-hidden="true">
        {initials}
      </span>
      <span className="o-bar__space">
        <span className="o-bar__spaceName">{name}</span>
        <span className="o-bar__spaceRole">{role}</span>
      </span>
    </>
  );
}

/** a fixed space (a brand or a creator): the face only, no menu */
export function SpaceName(props: { initials: string; name: string; role: string; href: string }) {
  return (
    <a className="o-bar__spaceBtn" href={props.href}>
      <Face {...props} />
    </a>
  );
}

export function SpaceSwitcher({
  initials,
  name,
  role,
  items,
  add,
}: {
  initials: string;
  name: string;
  role: string;
  items: SpaceItem[];
  add?: { label: string; href: string };
}) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const btn = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  useEscape(open, () => {
    setOpen(false);
    btn.current?.focus();
  });
  useEffect(() => {
    if (!open) return;
    input.current?.focus();
    const onPointer = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!menu.current?.contains(t) && !btn.current?.contains(t)) setOpen(false);
    };
    document.addEventListener('pointerdown', onPointer);
    return () => document.removeEventListener('pointerdown', onPointer);
  }, [open]);
  const shown = useMemo(() => {
    const s = q.trim().toLowerCase();
    return s ? items.filter((i) => (i.label + ' ' + (i.sub ?? '')).toLowerCase().includes(s)) : items;
  }, [items, q]);
  const groups = useMemo(() => {
    const m = new Map<string, SpaceItem[]>();
    for (const i of shown) m.set(i.group, [...(m.get(i.group) ?? []), i]);
    return [...m];
  }, [shown]);
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    const links = focusablesIn(menu.current, 'a');
    if (!links.length) return;
    e.preventDefault();
    const k = links.indexOf(document.activeElement as HTMLElement);
    const next = k < 0 ? (e.key === 'ArrowDown' ? 0 : links.length - 1) : k + (e.key === 'ArrowDown' ? 1 : -1);
    links[Math.max(0, Math.min(links.length - 1, next))].focus();
  };
  return (
    <div className="o-bar__switch">
      <button
        ref={btn}
        className="o-bar__spaceBtn"
        type="button"
        aria-expanded={open ? 'true' : 'false'}
        aria-controls="space-switch"
        aria-label={'Switch brand, now ' + name}
        onClick={() => setOpen(!open)}
      >
        <Face initials={initials} name={name} role={role} />
        <Icon name="i-chev" className="a-svg o-bar__chev" />
      </button>
      <div
        ref={menu}
        className="o-bar__menu u-onLight"
        id="space-switch"
        hidden={!open}
        onKeyDown={onKeyDown}
        onBlur={(e) => {
          const to = e.relatedTarget as Node | null;
          if (to && !menu.current?.contains(to) && to !== btn.current) setOpen(false);
        }}
      >
        <label className="o-bar__find">
          <Icon name="i-search" />
          <span className="sr-only">Find a brand or campaign</span>
          <input
            ref={input}
            type="search"
            placeholder="Find a brand or campaign"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && shown[0]) window.location.assign(shown[0].href);
            }}
          />
        </label>
        <div className="o-bar__list">
          {groups.map(([g, list]) => (
            <div key={g}>
              <p className="o-bar__group">{g}</p>
              {list.map((i) => (
                <a
                  key={i.group + i.href + i.label}
                  className="o-bar__item"
                  href={i.href}
                  aria-current={i.on ? 'true' : undefined}
                >
                  <span>
                    {i.label}
                    {i.sub && <small>{i.sub}</small>}
                  </span>
                  {i.on && <Icon name="i-check" />}
                </a>
              ))}
            </div>
          ))}
          {!shown.length && <p className="o-bar__none">Nothing matches &ldquo;{q}&rdquo;.</p>}
        </div>
        {add && (
          <a className="o-bar__item -add" href={add.href}>
            <Icon name="i-plus" />
            {add.label}
          </a>
        )}
      </div>
    </div>
  );
}
