'use client';
/* AIC Creator Platform: state that lives in the URL (?view=, ?page=, ?step=, ?creator=, #team, #winter-glow).

   Every route is prerendered, so the server cannot know the query or the hash. These hooks read them through
   useSyncExternalStore with an empty server snapshot: the first client render matches the server HTML (no
   hydration warning), then React re-renders with the real URL straight away. Next's useSearchParams would instead
   need a Suspense boundary on each static page and drop that part of the page from the prerendered HTML.
   Writes use history.replaceState (a view switch is not a new history entry), then notify the subscribers. */
import { useCallback, useSyncExternalStore } from 'react';

const listeners = new Set<() => void>();

function subscribe(fn: () => void): () => void {
  listeners.add(fn);
  window.addEventListener('popstate', fn);
  window.addEventListener('hashchange', fn);
  return () => {
    listeners.delete(fn);
    window.removeEventListener('popstate', fn);
    window.removeEventListener('hashchange', fn);
  };
}

function notify(): void {
  listeners.forEach((fn) => fn());
}

const serverSnapshot = () => '';

/** the current query string, "" on the server and during hydration */
export function useSearch(): string {
  return useSyncExternalStore(subscribe, () => window.location.search, serverSnapshot);
}

/** one query parameter, or null (also null on the server) */
export function useSearchParam(name: string): string | null {
  const search = useSearch();
  return search ? new URLSearchParams(search).get(name) : null;
}

/** the hash without its #, "" on the server */
export function useHash(): string {
  return useSyncExternalStore(subscribe, () => window.location.hash.slice(1), serverSnapshot);
}

/** replace the URL's query (and keep the path), without a new history entry */
export function replaceSearch(params: Record<string, string | null>): void {
  const q = new URLSearchParams(window.location.search);
  for (const [k, v] of Object.entries(params)) {
    if (v === null) q.delete(k);
    else q.set(k, v);
  }
  const s = q.toString();
  window.history.replaceState(
    window.history.state,
    '',
    window.location.pathname + (s ? '?' + s : '') + window.location.hash,
  );
  notify();
}

/** replace the URL's hash, without a new history entry or a jump */
export function replaceHash(hash: string): void {
  window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search + '#' + hash);
  notify();
}

/** a hash state pair: the hash and a setter that replaces it */
export function useHashState(): [string, (hash: string) => void] {
  const hash = useHash();
  return [hash, useCallback((h: string) => replaceHash(h), [])];
}
