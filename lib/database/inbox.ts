import { and, count, desc, eq, inArray, isNull } from "drizzle-orm";
import { answers, grades, jobs } from "../../drizzle/schema";
import { db } from "./db";

export type InboxJob = Awaited<ReturnType<typeof getInboxJobs>>[number];

/**
 * Returns the jobs waiting for this user's grade, newest first. Claude's verdict,
 * reason and failed checks are left out, so they can't influence the grade.
 */
export async function getInboxJobs(userId: number) {
  return db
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
    })
    .from(answers)
    .innerJoin(jobs, eq(jobs.id, answers.jobId))
    .leftJoin(
      grades,
      and(eq(grades.jobId, answers.jobId), eq(grades.userId, answers.userId)),
    )
    .where(
      and(
        eq(answers.userId, userId),
        eq(answers.inInbox, true),
        isNull(grades.id), // a deleted job keeps its grade, so it doesn't come back
        isNull(jobs.takenDownAt),
      ),
    )
    .orderBy(desc(jobs.createdAt), desc(jobs.id));
}

/** Returns Claude's answers for this user's open jobs without a grade, newest job first. */
export async function getUngradedAnswers(userId: number) {
  return (
    db
      .select({
        id: answers.id,
        relevant: answers.relevant,
        failedChecks: answers.failedChecks,
        inInbox: answers.inInbox,
      })
      .from(answers)
      .innerJoin(jobs, eq(jobs.id, answers.jobId))
      // A left join keeps answers without a grade and leaves their grade empty.
      .leftJoin(
        grades,
        and(eq(grades.jobId, answers.jobId), eq(grades.userId, answers.userId)),
      )
      .where(
        and(
          eq(answers.userId, userId),
          isNull(grades.id),
          isNull(jobs.takenDownAt),
        ),
      )
      .orderBy(desc(jobs.createdAt), desc(jobs.id))
  );
}

/** Returns how many jobs this user has graded. Deleted ones count too. */
export async function countGrades(userId: number) {
  const [row] = await db
    .select({ total: count() })
    .from(grades)
    .where(eq(grades.userId, userId));

  return row.total;
}

export async function addToInbox(answerIds: number[]) {
  await db
    .update(answers)
    .set({ inInbox: true })
    .where(inArray(answers.id, answerIds));
}
