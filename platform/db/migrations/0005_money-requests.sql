ALTER TABLE "campaigns" ALTER COLUMN "rate_manychat_bps" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "campaigns" ALTER COLUMN "rate_manychat_bps" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "campaigns" ALTER COLUMN "rate_link_in_bio_bps" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "campaigns" ALTER COLUMN "rate_link_in_bio_bps" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "campaigns" ALTER COLUMN "rate_fb_bio_bps" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "campaigns" ALTER COLUMN "rate_fb_bio_bps" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "statements" ADD COLUMN "changed_since_approval" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "payout_batches" ADD CONSTRAINT "payout_batches_uq" UNIQUE("month","method","reference");--> statement-breakpoint
ALTER TABLE "campaigns" ADD CONSTRAINT "campaigns_rates_all_or_none" CHECK ((rate_manychat_bps is null) = (rate_link_in_bio_bps is null) and (rate_link_in_bio_bps is null) = (rate_fb_bio_bps is null));--> statement-breakpoint
ALTER TABLE "adjustments" ADD CONSTRAINT "adjustments_refund_negative" CHECK (kind <> 'refund' or amount_cents < 0);