'use client';
/* AIC Creator Platform: top bar search. Matches names, handles, campaigns and placements in the stand-in data
   (copy.md, 2c update). Before anything is typed it shows its suggestions (server-rendered, passed as children).
   The arrow keys move between the field and the results; Enter follows the focused link. */
import { useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { focusablesIn } from '@/lib/hooks/useFocus';
import type { SearchIndex } from '@/lib/types';

export function SearchPanelBody({
  index,
  placeholder,
  children,
}: {
  index: SearchIndex;
  placeholder: string;
  children: ReactNode;
}) {
  const [value, setValue] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const q = value.trim().toLowerCase();
  const hits = q
    ? index.items.filter((it) => (it.title + ' ' + it.sub + ' ' + (it.extra || '')).toLowerCase().indexOf(q) > -1)
    : [];
  const live = !q
    ? ''
    : hits.length
      ? hits.length + (hits.length === 1 ? ' result' : ' results')
      : 'Nothing matches “' + value.trim() + '”.';

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    const all = [input.current!, ...focusablesIn(e.currentTarget, '.m-search__item')];
    const k = all.indexOf(document.activeElement as HTMLElement);
    if (k < 0) return;
    e.preventDefault();
    all[Math.max(0, Math.min(all.length - 1, k + (e.key === 'ArrowDown' ? 1 : -1)))].focus();
  };

  return (
    <div className="m-search" onKeyDown={onKeyDown}>
      <label className="m-search__field">
        <span className="sr-only">{placeholder}</span>
        <svg className="a-svg" aria-hidden="true">
          <use href="#i-search" />
        </svg>
        <input
          ref={input}
          className="m-search__input"
          type="search"
          placeholder={placeholder}
          autoComplete="off"
          spellCheck={false}
          value={value}
          onChange={(e) => setValue(e.target.value)}
        />
      </label>
      <div className="m-search__body">
        {!q ? (
          children
        ) : !hits.length ? (
          <>
            <p className="m-search__line">
              Nothing matches <b>{'“' + value.trim() + '”'}</b>.
            </p>
            <p className="m-search__line">{index.none}</p>
          </>
        ) : (
          index.groups.map((g) => {
            const inG = hits.filter((h) => h.group === g);
            if (!inG.length) return null;
            return [
              <p className="m-search__group" key={g + ':h'}>
                {g}
              </p>,
              <ul className="m-search__list" key={g}>
                {inG.map((h) => (
                  <li key={h.href + h.title}>
                    <a className="m-search__item" href={h.href}>
                      <span>{h.title}</span>
                      <small>{h.sub}</small>
                    </a>
                  </li>
                ))}
              </ul>,
            ];
          })
        )}
      </div>
      <p className="m-search__foot" aria-hidden="true">
        Arrow keys to move, Enter to open
      </p>
      <p className="sr-only" role="status" aria-live="polite">
        {live}
      </p>
    </div>
  );
}
