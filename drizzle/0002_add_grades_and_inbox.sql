CREATE TABLE "grades" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "grades_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"user_id" integer NOT NULL,
	"job_id" integer NOT NULL,
	"relevant" boolean NOT NULL,
	"reason" text,
	"graded_at" timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
	"deleted_at" timestamp with time zone,
	CONSTRAINT "grades_user_id_job_id_key" UNIQUE("user_id","job_id")
);
--> statement-breakpoint
-- Added empty, filled in for earlier answers, then made required.
ALTER TABLE "answers" ADD COLUMN "in_inbox" boolean;--> statement-breakpoint
UPDATE "answers" SET "in_inbox" = "relevant";--> statement-breakpoint
ALTER TABLE "answers" ALTER COLUMN "in_inbox" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "jobs" ADD COLUMN "taken_down_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "grades" ADD CONSTRAINT "grades_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "grades" ADD CONSTRAINT "grades_job_id_fkey" FOREIGN KEY ("job_id") REFERENCES "public"."jobs"("id") ON DELETE no action ON UPDATE no action;