-- Only renames, so all saved data stays.
ALTER TABLE "added_ads" RENAME TO "user_added_jobs";--> statement-breakpoint
ALTER SEQUENCE "added_ads_id_seq" RENAME TO "user_added_jobs_id_seq";--> statement-breakpoint
ALTER TABLE "user_added_jobs" RENAME CONSTRAINT "added_ads_pkey" TO "user_added_jobs_pkey";--> statement-breakpoint
ALTER TABLE "user_added_jobs" RENAME CONSTRAINT "added_ads_user_id_url_key" TO "user_added_jobs_user_id_url_key";--> statement-breakpoint
ALTER TABLE "user_added_jobs" RENAME CONSTRAINT "added_ads_user_id_fkey" TO "user_added_jobs_user_id_fkey";
