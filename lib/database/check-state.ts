import { and, eq, isNull, lt, or, sql } from "drizzle-orm";
import { users } from "../../drizzle/schema";
import { db } from "./db";

/** Returns the user's local date when a check last finished, or null if one is needed anyway. */
export async function getLastCheckDay(userId: number) {
  const [user] = await db
    .select({ lastCheckDay: users.lastCheckDay })
    .from(users)
    .where(eq(users.id, userId));

  return user.lastCheckDay;
}

/**
 * Lets only one tab or device run the check. Returns false if another one is
 * running it. The database looks and locks in one go, so two can't start at the
 * same moment.
 */
export async function lockCheck(userId: number) {
  const locked = await db
    .update(users)
    .set({
      // Longer than the 5 minutes the server may work on one check, so the lock
      // only runs out by itself if the server stopped halfway.
      checkLockedUntil: sql`CURRENT_TIMESTAMP + interval '6 minutes'`,
    })
    .where(
      and(
        eq(users.id, userId),
        or(
          isNull(users.checkLockedUntil),
          lt(users.checkLockedUntil, sql`CURRENT_TIMESTAMP`),
        ),
      ),
    )
    .returning({ id: users.id });

  return locked.length > 0;
}

export async function unlockCheck(userId: number) {
  await db
    .update(users)
    .set({ checkLockedUntil: null })
    .where(eq(users.id, userId));
}

/**
 * Marks the day's check as finished. Does nothing if the user changed the
 * companies during the check, because a new one still needs a check.
 */
export async function finishCheck(
  userId: number,
  today: string,
  checkedCompanyIds: number[],
) {
  await db
    .update(users)
    .set({ lastCheckDay: today })
    .where(
      and(
        eq(users.id, userId),
        eq(users.selectedCompanyIds, checkedCompanyIds),
      ),
    );
}
