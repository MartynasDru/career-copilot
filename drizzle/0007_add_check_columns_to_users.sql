ALTER TABLE "users" ADD COLUMN "profile_changed_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "last_check_day" date;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "check_locked_until" timestamp with time zone;