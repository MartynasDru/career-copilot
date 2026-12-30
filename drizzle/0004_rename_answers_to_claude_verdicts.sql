-- Only renames, so all saved data stays.
ALTER TABLE "answers" RENAME TO "claude_verdicts";--> statement-breakpoint
ALTER TABLE "claude_verdicts" RENAME COLUMN "failed_checks" TO "failed_criteria";--> statement-breakpoint
ALTER SEQUENCE "answers_id_seq" RENAME TO "claude_verdicts_id_seq";--> statement-breakpoint
ALTER TABLE "claude_verdicts" RENAME CONSTRAINT "answers_pkey" TO "claude_verdicts_pkey";--> statement-breakpoint
ALTER TABLE "claude_verdicts" RENAME CONSTRAINT "answers_user_id_job_id_key" TO "claude_verdicts_user_id_job_id_key";--> statement-breakpoint
ALTER TABLE "claude_verdicts" RENAME CONSTRAINT "answers_user_id_fkey" TO "claude_verdicts_user_id_fkey";--> statement-breakpoint
ALTER TABLE "claude_verdicts" RENAME CONSTRAINT "answers_job_id_fkey" TO "claude_verdicts_job_id_fkey";
