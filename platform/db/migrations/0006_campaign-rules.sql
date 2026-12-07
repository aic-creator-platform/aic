ALTER TABLE "commission_rules" DROP CONSTRAINT "commission_rules_scope_uq";--> statement-breakpoint
ALTER TABLE "commission_rules" ADD COLUMN "campaign_id" uuid;--> statement-breakpoint
ALTER TABLE "commission_rules" ADD CONSTRAINT "commission_rules_campaign_id_campaigns_id_fk" FOREIGN KEY ("campaign_id") REFERENCES "public"."campaigns"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "commission_rules_campaign_idx" ON "commission_rules" USING btree ("campaign_id");--> statement-breakpoint
ALTER TABLE "commission_rules" ADD CONSTRAINT "commission_rules_scope_uq" UNIQUE NULLS NOT DISTINCT("brand_id","campaign_id","creator_id","effective_from");--> statement-breakpoint
ALTER TABLE "commission_rules" ADD CONSTRAINT "commission_rules_campaign_scope" CHECK (campaign_id is null or (brand_id is not null and creator_id is null));