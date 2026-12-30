import { and, eq, isNull, or } from "drizzle-orm";
import { users } from "../../drizzle/schema";
import { db } from "./db";

/**
 * The id of the owner, the first row in the table. Only for login and the
 * terminal commands. Pages and actions use requireUserId.
 */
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

/**
 * Connects a Google account to the owner's row, and never adds a new row.
 * Returns false if the row already belongs to another Google account.
 */
export async function linkOwner(googleId: string) {
  const linked = await db
    .update(users)
    .set({ googleId })
    .where(
      and(
        eq(users.id, await getOwnerId()),
        or(isNull(users.googleId), eq(users.googleId, googleId)),
      ),
    )
    .returning({ id: users.id });

  return linked.length > 0;
}

/** The id of the user with this Google account, or null if there is none. */
export async function findUserId(googleId: string) {
  const [user] = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.googleId, googleId));

  return user?.id ?? null;
}
