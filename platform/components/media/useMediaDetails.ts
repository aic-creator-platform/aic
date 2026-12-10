'use client';
/* AIC Creator Platform: a packed media set (lib/media.ts) arrives with its posts' numbers only. This fetches the
   words and pictures of the posts on screen, ten or so at a time, and fills them in; a whole set needs nothing. */
import { useCallback, useEffect, useRef, useState } from 'react';
import { loadMediaDetails } from '@/lib/actions/media';
import type { MediaDetails, MediaPost } from '@/lib/media';

export function useMediaDetails(packed: boolean, onScreen: MediaPost[]) {
  const [got, setGot] = useState<Record<string, MediaDetails>>({});
  const asked = useRef(new Set<string>());
  const mounted = useRef(true);
  const key = packed ? onScreen.map((p) => p.id).join(',') : '';

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  useEffect(() => {
    const ids = key.split(',').filter((id) => id && !asked.current.has(id));
    if (!ids.length) return;
    ids.forEach((id) => asked.current.add(id));
    // kept even when more posts come on screen meanwhile; only a screen that has gone drops the answer
    void loadMediaDetails({ ids: ids.join(',') }).then((a) => {
      if (a.ok && mounted.current) setGot((g) => ({ ...g, ...a.details }));
      // a failed fetch can be asked again when the posts next come on screen
      if (!a.ok) ids.forEach((id) => asked.current.delete(id));
    });
  }, [key]);

  return useCallback((p: MediaPost): MediaPost => (packed && got[p.id] ? { ...p, ...got[p.id] } : p), [got, packed]);
}
