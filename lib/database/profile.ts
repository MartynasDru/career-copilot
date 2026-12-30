import { eq } from "drizzle-orm";
import { users } from "../../drizzle/schema";
import { db } from "./db";

export type Profile = {
  cv: string;
  /** The "What I'm looking for" text. */
  preferences: string;
  selectedCompanyIds: number[];
};

/** Returns what the user saved on the Profile page. Each part is null until the first save. */
export async function getProfile(userId: number) {
  const [profile] = await db
    .select({
      cv: users.cv,
      preferences: users.preferences,
      selectedCompanyIds: users.selectedCompanyIds,
    })
    .from(users)
    .where(eq(users.id, userId));

  return profile;
}

export async function saveProfile(
  userId: number,
  { cv, preferences, selectedCompanyIds }: Profile,
) {
  await db
    .update(users)
    .set({ cv, preferences, selectedCompanyIds })
    .where(eq(users.id, userId));
}
