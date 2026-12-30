import {
  and,
  eq,
  inArray,
  isNotNull,
  isNull,
  lt,
  notInArray,
  or,
  sql,
} from "drizzle-orm";
import { claudeVerdicts, grades, jobs, users } from "../../drizzle/schema";
import { db } from "./db";
import type { askClaudeAboutJob } from "../job-check/ask-claude";

type NewJob = typeof jobs.$inferInsert;
type ClaudeVerdict = Awaited<ReturnType<typeof askClaudeAboutJob>>;

/** Returns the job board ids of one company's saved jobs. */
export async function getSavedJobIds(company: string) {
  const rows = await db
    .select({ externalId: jobs.externalId })
    .from(jobs)
    .where(eq(jobs.company, company));

  return new Set(rows.map((row) => row.externalId));
}

/** Finds a job from the feeds by its job board id, or by its link if the id isn't known. */
export async function findFeedJob(url: string, externalId: string | null) {
  const [job] = await db
    .select({ id: jobs.id, title: jobs.title, company: jobs.company })
    .from(jobs)
    .where(externalId ? eq(jobs.externalId, externalId) : eq(jobs.url, url))
    .limit(1);

  return job ?? null;
}

/**
 * Which ungraded jobs to check again, besides the ones without a verdict:
 * "outdated" means checked before the CV or preferences last changed.
 */
export type Recheck = "none" | "outdated" | "all";

/** Returns one company's open jobs that need a check for this user. */
export async function getJobsToCheck(
  userId: number,
  company: string,
  recheck: Recheck = "none",
) {
  return (
    db
      .select({
        id: jobs.id,
        title: jobs.title,
        location: jobs.location,
        adText: jobs.adText,
      })
      .from(jobs)
      // A left join keeps jobs without a verdict and leaves their verdict empty.
      .leftJoin(
        claudeVerdicts,
        and(
          eq(claudeVerdicts.jobId, jobs.id),
          eq(claudeVerdicts.userId, userId),
        ),
      )
      .leftJoin(
        grades,
        and(eq(grades.jobId, jobs.id), eq(grades.userId, userId)),
      )
      .where(
        and(
          eq(jobs.company, company),
          or(
            isNull(claudeVerdicts.id),
            recheck === "none"
              ? undefined // leaves this part out
              : and(
                  isNull(grades.id),
                  recheck === "outdated"
                    ? lt(claudeVerdicts.createdAt, getProfileChangedAt(userId))
                    : undefined,
                ),
          ),
          isNull(jobs.takenDownAt),
        ),
      )
      // New jobs first, then the oldest verdicts, so rechecks with a limit move on
      // to other jobs each time.
      .orderBy(sql`${claudeVerdicts.createdAt} asc nulls first`, jobs.id)
  );
}

/** A small query inside a bigger one, so the times are compared in the database. */
function getProfileChangedAt(userId: number) {
  return db
    .select({ profileChangedAt: users.profileChangedAt })
    .from(users)
    .where(eq(users.id, userId));
}

/** Saves a job. A job that is already saved gets the latest ad. */
export async function saveJob(job: NewJob) {
  const { title, location, url, adText, salary } = job;

  await db
    .insert(jobs)
    .values(job)
    .onConflictDoUpdate({
      target: [jobs.company, jobs.externalId],
      set: { title, location, url, adText, salary },
    });
}

/**
 * Marks one company's saved jobs that are missing from its feed as taken down,
 * and unmarks the ones that came back. Call it only if the feed loaded.
 */
export async function updateTakenDownJobs(company: string, feedIds: string[]) {
  // In a transaction either both steps are saved or neither is.
  await db.transaction(async (tx) => {
    await tx
      .update(jobs)
      .set({ takenDownAt: sql`CURRENT_TIMESTAMP` })
      .where(
        and(
          eq(jobs.company, company),
          isNull(jobs.takenDownAt), // keeps the first date
          notInArray(jobs.externalId, feedIds),
        ),
      );

    await tx
      .update(jobs)
      .set({ takenDownAt: null })
      .where(
        and(
          eq(jobs.company, company),
          isNotNull(jobs.takenDownAt),
          inArray(jobs.externalId, feedIds),
        ),
      );
  });
}

/**
 * Saves the Claude verdict, or replaces the one from an earlier check. Claude's
 * picks go straight to the inbox, and a job already there stays.
 */
export async function saveClaudeVerdict(
  userId: number,
  jobId: number,
  verdict: ClaudeVerdict,
) {
  await db
    .insert(claudeVerdicts)
    .values({ userId, jobId, ...verdict, inInbox: verdict.relevant })
    .onConflictDoUpdate({
      target: [claudeVerdicts.userId, claudeVerdicts.jobId],
      set: {
        ...verdict,
        // "excluded" is Postgres's name for the new row that met an existing one.
        inInbox: sql`${claudeVerdicts.inInbox} or excluded.in_inbox`,
        createdAt: sql`CURRENT_TIMESTAMP`,
      },
    });
}
