ALTER TABLE "unmatched_daily_metrics" ADD COLUMN "source" "link_source" DEFAULT 'api' NOT NULL;
--> statement-breakpoint
ALTER TABLE "unmatched_daily_metrics" DROP CONSTRAINT "unmatched_daily_metrics_brand_id_day_tag_key_pk";--> statement-breakpoint
ALTER TABLE "unmatched_daily_metrics" ADD CONSTRAINT "unmatched_daily_metrics_brand_id_day_tag_key_source_pk" PRIMARY KEY("brand_id","day","tag_key","source");--> statement-breakpoint
CREATE UNIQUE INDEX "amazon_connections_advertiser_uq" ON "amazon_connections" USING btree ("profile_id","advertiser_id") WHERE status in ('connected', 'failed') and profile_id is not null;--> statement-breakpoint
CREATE UNIQUE INDEX "tracking_links_slot_uq" ON "tracking_links" USING btree ("campaign_id","creator_id","placement") WHERE ended_at is null;