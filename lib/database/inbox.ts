import { and, count, desc, eq, inArray, isNull } from "drizzle-orm";
import { answers, grades, jobs } from "../../drizzle/schema";
import { db } from "./db";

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
