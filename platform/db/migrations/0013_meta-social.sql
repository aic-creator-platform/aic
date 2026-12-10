CREATE TYPE "public"."meta_deletion_source" AS ENUM('data-deletion', 'deauthorize');--> statement-breakpoint
CREATE TYPE "public"."meta_login_kind" AS ENUM('instagram', 'facebook');--> statement-breakpoint
CREATE TYPE "public"."meta_login_status" AS ENUM('connected', 'expired', 'revoked');--> statement-breakpoint
CREATE TABLE "meta_deletions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"confirmation_code" text NOT NULL,
	"meta_user_id" text NOT NULL,
	"source" "meta_deletion_source" NOT NULL,
	"logins" integer DEFAULT 0 NOT NULL,
	"requested_at" timestamp with time zone DEFAULT now() NOT NULL,
	"done_at" timestamp with time zone,
	CONSTRAINT "meta_deletions_confirmation_code_unique" UNIQUE("confirmation_code")
);
--> statement-breakpoint
CREATE TABLE "meta_logins" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"creator_id" uuid NOT NULL,
	"kind" "meta_login_kind" NOT NULL,
	"meta_user_id" text NOT NULL,
	"name" text NOT NULL,
	"status" "meta_login_status" NOT NULL,
	"token_enc" text,
	"token_expires_at" timestamp with time zone,
	"scopes" text[] DEFAULT '{}' NOT NULL,
	"connected_by" uuid,
	"connected_at" timestamp with time zone DEFAULT now() NOT NULL,
	"last_read_at" timestamp with time zone,
	"expired_at" timestamp with time zone,
	"last_error" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "meta_logins_creator_kind_user_uq" UNIQUE("creator_id","kind","meta_user_id")
);
--> statement-breakpoint
CREATE TABLE "social_accounts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"login_id" uuid NOT NULL,
	"creator_id" uuid NOT NULL,
	"platform" "social_platform" NOT NULL,
	"external_id" text NOT NULL,
	"name" text NOT NULL,
	"followers" integer DEFAULT 0 NOT NULL,
	"page_token_enc" text,
	"active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "social_accounts_login_platform_external_uq" UNIQUE("login_id","platform","external_id")
);
--> statement-breakpoint
CREATE TABLE "social_post_days" (
	"post_id" uuid NOT NULL,
	"day" date NOT NULL,
	"views" bigint DEFAULT 0 NOT NULL,
	"reach" bigint DEFAULT 0 NOT NULL,
	"likes" integer DEFAULT 0 NOT NULL,
	"comments" integer DEFAULT 0 NOT NULL,
	"shares" integer DEFAULT 0 NOT NULL,
	"saves" integer DEFAULT 0 NOT NULL,
	"avg_watch_ms" integer,
	CONSTRAINT "social_post_days_post_id_day_pk" PRIMARY KEY("post_id","day")
);
--> statement-breakpoint
CREATE TABLE "social_posts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"account_id" uuid NOT NULL,
	"creator_id" uuid NOT NULL,
	"platform" "social_platform" NOT NULL,
	"external_id" text NOT NULL,
	"media_type" text NOT NULL,
	"caption" text DEFAULT '' NOT NULL,
	"permalink" text,
	"thumbnail_url" text,
	"posted_at" timestamp with time zone NOT NULL,
	"length_sec" integer,
	"campaign_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "social_posts_account_external_uq" UNIQUE("account_id","external_id")
);
--> statement-breakpoint
ALTER TABLE "meta_logins" ADD CONSTRAINT "meta_logins_creator_id_creators_id_fk" FOREIGN KEY ("creator_id") REFERENCES "public"."creators"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "meta_logins" ADD CONSTRAINT "meta_logins_connected_by_users_id_fk" FOREIGN KEY ("connected_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "social_accounts" ADD CONSTRAINT "social_accounts_login_id_meta_logins_id_fk" FOREIGN KEY ("login_id") REFERENCES "public"."meta_logins"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "social_accounts" ADD CONSTRAINT "social_accounts_creator_id_creators_id_fk" FOREIGN KEY ("creator_id") REFERENCES "public"."creators"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "social_post_days" ADD CONSTRAINT "social_post_days_post_id_social_posts_id_fk" FOREIGN KEY ("post_id") REFERENCES "public"."social_posts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "social_posts" ADD CONSTRAINT "social_posts_account_id_social_accounts_id_fk" FOREIGN KEY ("account_id") REFERENCES "public"."social_accounts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "social_posts" ADD CONSTRAINT "social_posts_creator_id_creators_id_fk" FOREIGN KEY ("creator_id") REFERENCES "public"."creators"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "social_posts" ADD CONSTRAINT "social_posts_campaign_id_campaigns_id_fk" FOREIGN KEY ("campaign_id") REFERENCES "public"."campaigns"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "meta_deletions_user_idx" ON "meta_deletions" USING btree ("meta_user_id");--> statement-breakpoint
CREATE INDEX "meta_logins_meta_user_idx" ON "meta_logins" USING btree ("meta_user_id");--> statement-breakpoint
CREATE INDEX "social_accounts_creator_idx" ON "social_accounts" USING btree ("creator_id");--> statement-breakpoint
CREATE INDEX "social_posts_creator_posted_idx" ON "social_posts" USING btree ("creator_id","posted_at");--> statement-breakpoint
-- the Supabase Data API lockdown (0012) covers tables that existed then; new tables get RLS with no policies too
ALTER TABLE "meta_logins" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "social_accounts" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "social_posts" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "social_post_days" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "meta_deletions" ENABLE ROW LEVEL SECURITY;
