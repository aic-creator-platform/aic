'use client';
/* AIC Creator Platform: notifications. The bell says how many are new; Mark all as read moves them to Earlier,
   says "Nothing new", and the bell goes quiet. */
import { useEffect, useRef, useState } from 'react';
import { useNotesRead } from '@/components/providers/ChromeProvider';
import { cx } from '@/lib/cx';
import type { ChromeNote } from '@/lib/types';
import { PanelTrigger } from './Panels';

export function Bell({ notes }: { notes: ChromeNote[] }) {
  const [read] = useNotesRead();
  const fresh = notes.filter((n) => n.unread).length;
  return (
    <PanelTrigger
      panel="panel-notes"
      className={cx('a-iconButton o-appTop__bell', !read && 'is-unread')}
      aria-label={read ? 'Notifications' : 'Notifications, ' + fresh + ' new'}
    >
      <svg className="a-svg" aria-hidden="true">
        <use href="#i-bell" />
      </svg>
    </PanelTrigger>
  );
}

function Note({ n, unread, ref }: { n: ChromeNote; unread: boolean; ref?: (el: HTMLAnchorElement | null) => void }) {
  return (
    <li>
      <a ref={ref} className={cx('m-notes__item', unread && 'is-unread')} href={n.href}>
        {unread && <span className="sr-only">Unread. </span>}
        <b>{n.title}</b>
        <span>{n.body}</span>
      </a>
    </li>
  );
}

/** the panel's lists; after Mark all as read, focus goes to the first item, now under Earlier */
export function NoteLists({ notes }: { notes: ChromeNote[] }) {
  const [read, markRead] = useNotesRead();
  const [justMarked, setJustMarked] = useState(false);
  const first = useRef<HTMLAnchorElement | null>(null);
  useEffect(() => {
    if (justMarked) first.current?.focus();
  }, [justMarked]);
  const fresh = notes.filter((n) => n.unread);
  const old = notes.filter((n) => !n.unread);
  const earlier = read ? fresh.concat(old) : old;
  return (
    <>
      <div className="m-notes__bar">
        <button
          className="a-link m-notes__mark"
          type="button"
          hidden={read}
          onClick={() => {
            markRead();
            setJustMarked(true);
          }}
        >
          Mark all as read
        </button>
      </div>
      <p className="m-notes__group">New</p>
      <ul className="m-notes__list">{!read && fresh.map((n) => <Note n={n} unread key={n.title} />)}</ul>
      <p className="m-notes__empty" hidden={!read}>
        Nothing new
      </p>
      <p className="m-notes__group">Earlier</p>
      <ul className="m-notes__list">
        {earlier.map((n, i) => (
          <Note
            n={n}
            unread={false}
            key={n.title}
            ref={
              i === 0
                ? (el) => {
                    first.current = el;
                  }
                : undefined
            }
          />
        ))}
      </ul>
    </>
  );
}
