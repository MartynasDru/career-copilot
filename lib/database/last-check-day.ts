import { eq } from "drizzle-orm";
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
