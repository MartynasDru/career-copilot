ALTER TABLE "users" ADD COLUMN "cv" text;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "preferences" text;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "selected_company_ids" integer[];