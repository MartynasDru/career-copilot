import { eq } from "drizzle-orm";
import { grades, jobs } from "../../drizzle/schema";
import { db } from "./db";

export type EvalJob = Awaited<ReturnType<typeof getEvalJobs>>[number];

/**
 * Returns every feed job this user graded, oldest grade first, for the eval to test.
 * Deleted ones and ads taken down are included, because the grade still counts.
 */
export async function getEvalJobs(userId: number) {
  return db
    .select({
      id: jobs.id,
      title: jobs.title,
      company: jobs.company,
      location: jobs.location,
      adText: jobs.adText,
      /** The user's grade, not the Claude verdict. */
      relevant: grades.relevant,
    })
    .from(grades)
    .innerJoin(jobs, eq(jobs.id, grades.jobId))
    .where(eq(grades.userId, userId))
    .orderBy(grades.id);
}
