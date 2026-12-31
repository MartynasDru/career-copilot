import {
  and,
  count,
  desc,
  eq,
  inArray,
  isNull,
  notExists,
  sql,
} from "drizzle-orm";
import { cache } from "react";
import {
  claudeVerdicts,
  companies,
  grades,
  jobs,
  users,
} from "../../drizzle/schema";
import { db } from "./db";

export type InboxJob = Awaited<ReturnType<typeof getInboxJobs>>[number];

/**
 * Returns the jobs waiting for this user's grade, newest first. The Claude verdict,
 * reason and failed criteria are left out, so they can't influence the grade.
 *
 * The menu and the inbox both need these jobs. "cache" makes them share one
 * database read per visit.
 */
export const getInboxJobs = cache(async (userId: number) => {
  return db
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
    })
    .from(claudeVerdicts)
    .innerJoin(jobs, eq(jobs.id, claudeVerdicts.jobId))
    .leftJoin(
      grades,
      and(
        eq(grades.jobId, claudeVerdicts.jobId),
        eq(grades.userId, claudeVerdicts.userId),
      ),
    )
    .where(
      and(
        eq(claudeVerdicts.userId, userId),
        eq(claudeVerdicts.inInbox, true),
        isNull(grades.id), // a deleted job keeps its grade, so it doesn't come back
        isNull(jobs.takenDownAt),
        isNotUnselected(userId),
      ),
    )
    .orderBy(desc(jobs.createdAt), desc(jobs.id));
});

/**
 * Leaves out jobs of companies this user unselected. Before the first profile
 * save nothing is selected or unselected, so every job stays.
 */
function isNotUnselected(userId: number) {
  return notExists(
    db
      .select({ id: companies.id })
      .from(companies)
      .innerJoin(users, eq(users.id, userId))
      .where(
        and(
          eq(companies.name, jobs.company),
          // "<> all" means the id is not in the list.
          sql`${companies.id} <> all(${users.selectedCompanyIds})`,
        ),
      ),
  );
}

/** Returns the Claude verdicts for this user's open jobs without a grade, newest job first. */
export async function getUngradedVerdicts(userId: number) {
  return (
    db
      .select({
        id: claudeVerdicts.id,
        relevant: claudeVerdicts.relevant,
        failedCriteria: claudeVerdicts.failedCriteria,
        inInbox: claudeVerdicts.inInbox,
      })
      .from(claudeVerdicts)
      .innerJoin(jobs, eq(jobs.id, claudeVerdicts.jobId))
      // A left join keeps verdicts without a grade and leaves their grade empty.
      .leftJoin(
        grades,
        and(
          eq(grades.jobId, claudeVerdicts.jobId),
          eq(grades.userId, claudeVerdicts.userId),
        ),
      )
      .where(
        and(
          eq(claudeVerdicts.userId, userId),
          isNull(grades.id),
          isNull(jobs.takenDownAt),
          isNotUnselected(userId),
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

export async function addToInbox(verdictIds: number[]) {
  await db
    .update(claudeVerdicts)
    .set({ inInbox: true })
    .where(inArray(claudeVerdicts.id, verdictIds));
}
