ALTER TABLE "social_posts" ADD COLUMN "days_from" date;--> statement-breakpoint
ALTER TABLE "social_posts" ADD COLUMN "daily_views" bigint[] DEFAULT '{}' NOT NULL;--> statement-breakpoint
ALTER TABLE "social_posts" ADD COLUMN "views" bigint DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "social_posts" ADD COLUMN "reach" bigint DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "social_posts" ADD COLUMN "likes" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "social_posts" ADD COLUMN "comments" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "social_posts" ADD COLUMN "shares" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "social_posts" ADD COLUMN "saves" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "social_posts" ADD COLUMN "avg_watch_ms" integer;--> statement-breakpoint
-- fill the summary for the posts already read (lib/server/meta/summary.ts keeps it from now on)
WITH r AS (
  SELECT post_id, min(day) AS f, max(day) AS l FROM social_post_days GROUP BY post_id
), filled AS (
  SELECT r.post_id, g.day::date AS day, max(d.views) OVER (PARTITION BY r.post_id ORDER BY g.day) AS views
  FROM r CROSS JOIN LATERAL generate_series(r.f, r.l, interval '1 day') AS g(day)
  LEFT JOIN social_post_days d ON d.post_id = r.post_id AND d.day = g.day::date
), arr AS (
  SELECT post_id, min(day) AS f, array_agg(coalesce(views, 0) ORDER BY day) AS daily FROM filled GROUP BY post_id
), latest AS (
  SELECT DISTINCT ON (post_id) post_id, views, reach, likes, comments, shares, saves, avg_watch_ms
  FROM social_post_days ORDER BY post_id, day DESC
)
UPDATE social_posts p SET days_from = arr.f, daily_views = arr.daily, views = latest.views, reach = latest.reach,
  likes = latest.likes, comments = latest.comments, shares = latest.shares, saves = latest.saves,
  avg_watch_ms = latest.avg_watch_ms
FROM arr JOIN latest ON latest.post_id = arr.post_id
WHERE p.id = arr.post_id;
