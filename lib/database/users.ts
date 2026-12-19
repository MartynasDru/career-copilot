import { users } from "../../drizzle/schema";
import { db } from "./db";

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
