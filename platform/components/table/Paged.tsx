'use client';
/* AIC Creator Platform: a list split over two pages (brand creators: 1 to 20, then 21 to 38 of 38). ?page=2 opens
   the second; a search in the surrounding table box shows every page at once. <Paged> holds the page; <PageOf>
   wraps each page's table and <Pager> is the Previous / Next row, wherever the markup puts them. */
import { createContext, useContext, useRef, useState, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { useSearchParam } from '@/lib/hooks/useUrl';
import { useTableBox } from './TableBox';

type Ctx = { page: number; setPage: (p: number) => void; count: number; showAll: boolean };
const PagedContext = createContext<Ctx | null>(null);

function usePaged(): Ctx {
  const c = useContext(PagedContext);
  if (!c) throw new Error('<PageOf> and <Pager> go inside <Paged>');
  return c;
}

export function Paged({ count, children }: { count: number; children: ReactNode }) {
  const q = useSearchParam('page');
  const box = useTableBox();
  const [picked, setPage] = useState<number | null>(null);
  const page = picked ?? (q === '2' && count > 1 ? 1 : 0);
  const showAll = !!box && box.query.trim() !== '';
  return <PagedContext.Provider value={{ page, setPage, count, showAll }}>{children}</PagedContext.Provider>;
}

export function PageOf({ index, children }: { index: number; children: ReactNode }) {
  const p = usePaged();
  return <div hidden={!p.showAll && p.page !== index}>{children}</div>;
}

/** `labels`: each page's range, "1 to 20 of 38" */
export function Pager({ labels }: { labels: string[] }) {
  const p = usePaged();
  const prev = useRef<HTMLButtonElement>(null);
  const next = useRef<HTMLButtonElement>(null);
  return (
    <div className="m-pager">
      <span>{labels[p.page]}</span>
      <span className="m-pager__btns">
        <button
          ref={prev}
          className="a-button -secondary -sm"
          type="button"
          disabled={p.page === 0}
          onClick={() => {
            /* the other button is disabled until this render lands, so render first, then focus */
            flushSync(() => p.setPage(p.page - 1));
            next.current?.focus();
          }}
        >
          Previous
        </button>
        <button
          ref={next}
          className="a-button -secondary -sm"
          type="button"
          disabled={p.page === p.count - 1}
          onClick={() => {
            flushSync(() => p.setPage(p.page + 1));
            prev.current?.focus();
          }}
        >
          Next
        </button>
      </span>
    </div>
  );
}
