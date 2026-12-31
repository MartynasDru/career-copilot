import { and, desc, eq, isNull, sql } from "drizzle-orm";
import { userAddedJobs } from "../../drizzle/schema";
import { cache } from "react";
import { db } from "./db";

type NewUserAddedJob = Pick<
  typeof userAddedJobs.$inferInsert,
  "url" | "adText" | "title" | "company" | "skills"
> & { reason: string | null };

export type UserAddedJob = Awaited<ReturnType<typeof getUserAddedJobs>>[number];

/** Saves a job the user found and added. Adding the same link again updates it, or brings it back if it was deleted. */
export async function saveUserAddedJob(userId: number, job: NewUserAddedJob) {
  const { adText, title, company, skills, reason } = job;

  await db
    .insert(userAddedJobs)
    .values({ userId, ...job })
    .onConflictDoUpdate({
      target: [userAddedJobs.userId, userAddedJobs.url],
      set: {
        adText,
        title,
        company,
        skills,
        // An empty box doesn't erase the reason saved earlier.
        reason: reason ?? sql`${userAddedJobs.reason}`,
        deletedAt: null,
      },
    });
}

/** Takes a user-added job off the list. It stays in the database for learning. */
export async function deleteUserAddedJob(userId: number, jobId: number) {
  await db
    .update(userAddedJobs)
    .set({ deletedAt: sql`CURRENT_TIMESTAMP` })
    .where(
      and(
        eq(userAddedJobs.userId, userId),
        eq(userAddedJobs.id, jobId),
        isNull(userAddedJobs.deletedAt),
      ),
    );
}

/**
 * Returns the jobs this user added and didn't delete, last added first.
 *
 * The menu and the Graded page both need these jobs. "cache" makes them share
 * one database read per visit.
 */
export const getUserAddedJobs = cache(async (userId: number) => {
  return db
    .select({
      id: userAddedJobs.id,
      company: userAddedJobs.company,
      title: userAddedJobs.title,
      url: userAddedJobs.url,
      skills: userAddedJobs.skills,
      reason: userAddedJobs.reason,
      addedAt: userAddedJobs.addedAt,
    })
    .from(userAddedJobs)
    .where(
      and(eq(userAddedJobs.userId, userId), isNull(userAddedJobs.deletedAt)),
    )
    .orderBy(desc(userAddedJobs.addedAt), desc(userAddedJobs.id));
});
