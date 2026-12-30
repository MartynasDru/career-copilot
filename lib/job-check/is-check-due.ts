import { getLastCheckDay } from "../database/last-check-day";
import { getProfile } from "../database/profile";

/**
 * Tells if a check should start or continue: the profile is filled in, and no
 * check has finished on the user's local date, e.g. "2026-12-30".
 */
export async function isCheckDue(userId: number, today: string) {
  const { cv, preferences, selectedCompanyIds } = await getProfile(userId);

  if (!cv || !preferences || !selectedCompanyIds?.length) {
    return false;
  }

  const lastCheckDay = await getLastCheckDay(userId);

  // Dates written like this sort as text. "<" and not "!==", because flying west
  // can turn the date back a day.
  return lastCheckDay === null || lastCheckDay < today;
}
