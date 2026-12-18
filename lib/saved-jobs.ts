import { and, desc, eq } from "drizzle-orm";
import { answers, jobs, users } from "../drizzle/schema";
import { db } from "./db";
import type { checkJob } from "./skills";

type NewJob = typeof jobs.$inferInsert;
type Answer = Awaited<ReturnType<typeof checkJob>>;

export type CheckedJob = Awaited<ReturnType<typeof getCheckedJobs>>[number];

/** Temporary: login replaces this in COPILOT-17. Until then there is one user, the owner. */
export async function getOwnerId() {
  const [owner] = await db
    .select({ id: users.id })
    .from(users)
    .orderBy(users.id)
    .limit(1);

  if (!owner) {
    throw new Error("The users table is empty. Add yourself as the first row.");
  }

  return owner.id;
}

/** Returns the job board ids of one company's jobs that already have an answer. */
export async function getCheckedIds(userId: number, company: string) {
  const rows = await db
    .select({ externalId: jobs.externalId })
    .from(jobs)
    .innerJoin(answers, eq(answers.jobId, jobs.id))
    .where(and(eq(answers.userId, userId), eq(jobs.company, company)));

  return new Set(rows.map((row) => row.externalId));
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

/** Saves a job and returns its id. A job that is already saved gets the latest ad. */
export async function saveJob(job: NewJob) {
  const { title, location, url, adText, salary } = job;

  const [saved] = await db
    .insert(jobs)
    .values(job)
    .onConflictDoUpdate({
      target: [jobs.company, jobs.externalId],
      set: { title, location, url, adText, salary },
    })
    .returning({ id: jobs.id });

  return saved.id;
}

export async function saveAnswer(
  userId: number,
  jobId: number,
  answer: Answer,
) {
  // If two checks run at once, the first answer stays.
  await db
    .insert(answers)
    .values({ userId, jobId, ...answer })
    .onConflictDoNothing();
}
