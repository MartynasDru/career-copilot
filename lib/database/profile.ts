import { eq, sql } from "drizzle-orm";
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

/** Saves the profile, and notes what the next check has to do because of the changes. */
export async function saveProfile(
  userId: number,
  { cv, preferences, selectedCompanyIds }: Profile,
) {
  await db
    .update(users)
    .set({
      cv,
      preferences,
      selectedCompanyIds,
      // In an update, a column name means the value from before the save.
      // "is distinct from" is "<>" that also works when the old value is empty.
      profileChangedAt: sql`case
        when ${users.cv} is distinct from ${cv}
          or ${users.preferences} is distinct from ${preferences}
        then CURRENT_TIMESTAMP
        else ${users.profileChangedAt}
      end`,
      // "@>" means "contains all of". A new company clears the day, so a check
      // starts right away.
      lastCheckDay: sql`case
        when ${users.selectedCompanyIds} @> ${sql.param(selectedCompanyIds, users.selectedCompanyIds)}
        then ${users.lastCheckDay}
      end`,
    })
    .where(eq(users.id, userId));
}
