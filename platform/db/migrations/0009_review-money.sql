ALTER TABLE "commission_rules" DROP CONSTRAINT "commission_rules_campaign_scope";--> statement-breakpoint
ALTER TABLE "adjustments" ADD COLUMN "request_id" uuid;--> statement-breakpoint
CREATE INDEX "statements_payout_batch_idx" ON "statements" USING btree ("payout_batch_id");--> statement-breakpoint
ALTER TABLE "adjustments" ADD CONSTRAINT "adjustments_request_id_unique" UNIQUE("request_id");--> statement-breakpoint
ALTER TABLE "commission_rules" ADD CONSTRAINT "commission_rules_campaign_scope" CHECK (campaign_id is null or brand_id is not null);