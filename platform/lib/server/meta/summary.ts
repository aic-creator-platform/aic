/* AIC Creator Platform: each post's summary of its daily readings (social_posts.days_from, daily_views and the
   latest totals), rebuilt from social_post_days for the posts given. The sync calls it after writing a day's
   readings, the seed after seeding; migration 0015 ran the same statement over everything there was.

   daily_views holds the lifetime views as read on each day from the first reading; a day with no reading repeats
   the day before (lifetime totals only go up, so a running maximum fills the gap). The Media screens then read one
   row per post, not one per post per day: at 2,000 creators that's 13,000 rows for a large brand, not 400,000. */
import { sql } from 'drizzle-orm';
import type { Db, Tx } from '@/db/client';

export async function refreshPostSummaries(q: Db | Tx, postIds: string[]): Promise<void> {
  const ids = postIds.filter((id) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id));
  if (!ids.length) return;
  for (let i = 0; i < ids.length; i += 2000) {
    const batch = sql.raw(`'{${ids.slice(i, i + 2000).join(',')}}'::uuid[]`);
    await q.execute(sql`
      with r as (
        select post_id, min(day) as f, max(day) as l from social_post_days where post_id = any(${batch}) group by post_id
      ), filled as (
        select r.post_id, g.day::date as day,
          max(d.views) over (partition by r.post_id order by g.day) as views
        from r cross join lateral generate_series(r.f, r.l, interval '1 day') as g(day)
        left join social_post_days d on d.post_id = r.post_id and d.day = g.day::date
      ), arr as (
        select post_id, min(day) as f, array_agg(coalesce(views, 0) order by day) as daily from filled group by post_id
      ), latest as (
        select distinct on (post_id) post_id, views, reach, likes, comments, shares, saves, avg_watch_ms
        from social_post_days where post_id = any(${batch}) order by post_id, day desc
      )
      update social_posts p set days_from = arr.f, daily_views = arr.daily, views = latest.views,
        reach = latest.reach, likes = latest.likes, comments = latest.comments, shares = latest.shares,
        saves = latest.saves, avg_watch_ms = latest.avg_watch_ms
      from arr join latest on latest.post_id = arr.post_id
      where p.id = arr.post_id`);
  }
}
