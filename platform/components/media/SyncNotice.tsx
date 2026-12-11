'use client';
/* AIC Creator Platform: "reading your posts" while a new Instagram or Facebook connection's first read is running
   (lib/data/media.ts metaFirstReads). The page re-reads itself every 15 seconds, and the notice goes once the posts
   are in (or there turned out to be none). */
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export function SyncNotice({ text }: { text: string }) {
  const router = useRouter();
  useEffect(() => {
    const t = window.setInterval(() => router.refresh(), 15_000);
    return () => window.clearInterval(t);
  }, [router]);
  return (
    <div className="m-banner m-syncNotice" role="status">
      <i className="a-live" aria-hidden="true" />
      <p className="m-banner__text">{text}</p>
    </div>
  );
}
