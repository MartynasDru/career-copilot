import { and, desc, eq, isNull, sql } from "drizzle-orm";
import { addedAds } from "../../drizzle/schema";
import { db } from "./db";

type NewAd = Pick<
  typeof addedAds.$inferInsert,
  "url" | "adText" | "title" | "company" | "skills"
> & { reason: string | null };

export type AddedAd = Awaited<ReturnType<typeof getAddedAds>>[number];

/** Saves an ad the user added. Adding the same link again updates it, or brings it back if it was deleted. */
export async function saveAddedAd(userId: number, ad: NewAd) {
  const { adText, title, company, skills, reason } = ad;

  await db
    .insert(addedAds)
    .values({ userId, ...ad })
    .onConflictDoUpdate({
      target: [addedAds.userId, addedAds.url],
      set: {
        adText,
        title,
        company,
        skills,
        // An empty box doesn't erase the reason saved earlier.
        reason: reason ?? sql`${addedAds.reason}`,
        deletedAt: null,
      },
    });
}

/** Takes an added ad off the list. It stays in the database for learning. */
export async function deleteAddedAd(userId: number, adId: number) {
  await db
    .update(addedAds)
    .set({ deletedAt: sql`CURRENT_TIMESTAMP` })
    .where(
      and(
        eq(addedAds.userId, userId),
        eq(addedAds.id, adId),
        isNull(addedAds.deletedAt),
      ),
    );
}

/** Returns the ads this user added and didn't delete, last added first. */
export async function getAddedAds(userId: number) {
  return db
    .select({
      id: addedAds.id,
      company: addedAds.company,
      title: addedAds.title,
      url: addedAds.url,
      reason: addedAds.reason,
      addedAt: addedAds.addedAt,
    })
    .from(addedAds)
    .where(and(eq(addedAds.userId, userId), isNull(addedAds.deletedAt)))
    .orderBy(desc(addedAds.addedAt), desc(addedAds.id));
}
