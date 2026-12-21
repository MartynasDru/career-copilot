import {
  and,
  desc,
  eq,
  inArray,
  isNotNull,
  isNull,
  notInArray,
  sql,
} from "drizzle-orm";
import { answers, jobs } from "../../drizzle/schema";
import { db } from "./db";
import type { askClaudeAboutJob } from "../job-check/ask-claude";

type NewJob = typeof jobs.$inferInsert;
type Answer = Awaited<ReturnType<typeof askClaudeAboutJob>>;

export type CheckedJob = Awaited<ReturnType<typeof getCheckedJobs>>[number];

/** Returns the job board ids of one company's saved jobs. */
export async function getSavedJobIds(company: string) {
  const rows = await db
    .select({ externalId: jobs.externalId })
    .from(jobs)
    .where(eq(jobs.company, company));

  return new Set(rows.map((row) => row.externalId));
}

/** Returns one company's open jobs that have no answer for this user. */
export async function getUncheckedJobs(userId: number, company: string) {
  return (
    db
      .select({
        id: jobs.id,
        title: jobs.title,
        location: jobs.location,
        adText: jobs.adText,
      })
      .from(jobs)
      // A left join keeps jobs without an answer and leaves their answer empty.
      .leftJoin(
        answers,
        and(eq(answers.jobId, jobs.id), eq(answers.userId, userId)),
      )
      .where(
        and(
          eq(jobs.company, company),
          isNull(answers.id),
          isNull(jobs.takenDownAt),
        ),
      )
      .orderBy(jobs.id)
  );
}

/** Returns every job that has an answer for this user, relevant ones first. */
export async function getCheckedJobs(userId: number) {
  return (
    db
      .select({
        id: jobs.id,
        company: jobs.company,
        title: jobs.title,
        location: jobs.location,
        url: jobs.url,
        salary: jobs.salary,
        skills: answers.skills,
        matchingSkills: answers.matchingSkills,
        neutralSummary: answers.neutralSummary,
        relevant: answers.relevant,
        reason: answers.reason,
        failedChecks: answers.failedChecks,
      })
      .from(jobs)
      .innerJoin(answers, eq(answers.jobId, jobs.id))
      .where(eq(answers.userId, userId))
      // Temporary: COPILOT-9 shows the newest first, so the order can't reveal the answer.
      .orderBy(desc(answers.relevant), jobs.id)
  );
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

/** Saves Claude's answer. Its picks go straight to the inbox. */
export async function saveAnswer(
  userId: number,
  jobId: number,
  answer: Answer,
) {
  // If two checks run at once, the first answer stays.
  await db
    .insert(answers)
    .values({ userId, jobId, ...answer, inInbox: answer.relevant })
    .onConflictDoNothing();
}
