import { and, desc, eq, isNull, sql } from "drizzle-orm";
import { claudeVerdicts, grades, jobs } from "../../drizzle/schema";
import { cache } from "react";
import { db } from "./db";

type Grade = {
  relevant: boolean;
  reason: string | null;
};

export type GradedJob = Awaited<ReturnType<typeof getGradedJobs>>[number];

/** Saves the user's grade for a job, or changes the one it already has. */
export async function saveGrade(
  userId: number,
  jobId: number,
  { relevant, reason }: Grade,
) {
  await db
    .insert(grades)
    .values({ userId, jobId, relevant, reason })
    .onConflictDoUpdate({
      target: [grades.userId, grades.jobId],
      // The first grading date stays, so a changed grade doesn't look like a new one.
      set: { relevant, reason },
      // E.g. an old browser tab can't change a job deleted in another one.
      setWhere: isNull(grades.deletedAt),
    });
}

/**
 * Grades a feed job relevant because the user added its link by hand. Unlike
 * saveGrade, this also brings back a job the user deleted earlier.
 */
export async function gradeFeedJobFromLink(
  userId: number,
  jobId: number,
  reason: string | null,
) {
  await db
    .insert(grades)
    .values({ userId, jobId, relevant: true, reason })
    .onConflictDoUpdate({
      target: [grades.userId, grades.jobId],
      set: {
        relevant: true,
        // An empty box doesn't erase the reason saved earlier.
        reason: reason ?? sql`${grades.reason}`,
        deletedAt: null,
      },
    });
}

/** Takes a graded job off the list. Its grade stays for learning and the eval. */
export async function deleteGradedJob(userId: number, jobId: number) {
  await db
    .update(grades)
    .set({ deletedAt: sql`CURRENT_TIMESTAMP` })
    .where(
      and(
        eq(grades.userId, userId),
        eq(grades.jobId, jobId),
        isNull(grades.deletedAt),
      ),
    );
}

/**
 * Returns the jobs this user graded and didn't delete, last graded first. The
 * Claude verdict, its reason and the failed criteria are left out, as in the inbox.
 *
 * The menu and the Graded page both need these jobs. "cache" makes them share
 * one database read per visit.
 */
export const getGradedJobs = cache(async (userId: number) => {
  const rows = await db
    .select({
      id: jobs.id,
      company: jobs.company,
      title: jobs.title,
      location: jobs.location,
      url: jobs.url,
      salary: jobs.salary,
      skills: claudeVerdicts.skills,
      matchingSkills: claudeVerdicts.matchingSkills,
      neutralSummary: claudeVerdicts.neutralSummary,
      takenDownAt: jobs.takenDownAt,
      relevant: grades.relevant,
      reason: grades.reason,
      gradedAt: grades.gradedAt,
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
    .where(and(eq(grades.userId, userId), isNull(grades.deletedAt)))
    .orderBy(desc(grades.gradedAt), desc(grades.id));

  // Skills are saved by the job check, so an unchecked job has none.
  return rows.map((job) => ({
    ...job,
    skills: job.skills ?? [],
    matchingSkills: job.matchingSkills ?? [],
  }));
});
