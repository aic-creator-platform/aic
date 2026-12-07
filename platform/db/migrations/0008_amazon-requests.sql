ALTER TABLE "amazon_connections" ADD COLUMN "advertiser_id" text;--> statement-breakpoint
CREATE INDEX "tracking_links_brand_source_idx" ON "tracking_links" USING btree ("brand_id","source");