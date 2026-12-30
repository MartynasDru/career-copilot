import { and, eq } from "drizzle-orm";
import {
  claudeVerdicts,
  grades,
  jobs,
  userAddedJobs,
} from "../../drizzle/schema";
import { db } from "./db";

export type PastGrade = Awaited<ReturnType<typeof getPastGrades>>[number];

/**
 * Returns every job this user graded or added, oldest first in each group, as
 * examples for Claude. Deleted ones are included, because the opinion still counts.
 */
export async function getPastGrades(userId: number) {
  const feedJobs = await db
    .select({
      jobId: jobs.id,
      title: jobs.title,
      company: jobs.company,
      skills: claudeVerdicts.skills,
      relevant: grades.relevant,
      reason: grades.reason,
    })
    .from(grades)
    .innerJoin(jobs, eq(jobs.id, grades.jobId))
    // A left join keeps graded jobs that Claude hasn't checked yet.
    .leftJoin(
      claudeVerdicts,
      and(
        eq(claudeVerdicts.jobId, grades.jobId),
        eq(claudeVerdicts.userId, grades.userId),
      ),
    )
    .where(eq(grades.userId, userId))
    .orderBy(grades.id);

  const addedJobs = await db
    .select({
      title: userAddedJobs.title,
      company: userAddedJobs.company,
      skills: userAddedJobs.skills,
      reason: userAddedJobs.reason,
    })
    .from(userAddedJobs)
    .where(eq(userAddedJobs.userId, userId))
    .orderBy(userAddedJobs.id);

  return [
    // Skills come from the Claude verdict, so an unchecked job has none.
    ...feedJobs.map((job) => ({ ...job, skills: job.skills ?? [] })),
    // The user only adds jobs they like. They aren't in the jobs table, so they have no job id.
    ...addedJobs.map((job) => ({ ...job, jobId: null, relevant: true })),
  ];
}
