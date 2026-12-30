import { getProfile, type Profile } from "../database/profile";

/** The part of the profile that Claude reads. */
export type CvAndPreferences = Pick<Profile, "cv" | "preferences">;

/** Returns the saved profile, or throws if the user hasn't filled it in yet. */
export async function getFilledProfile(userId: number): Promise<Profile> {
  const { cv, preferences, selectedCompanyIds } = await getProfile(userId);

  // Without this, Claude would judge the jobs against an empty CV.
  if (!cv || !preferences || !selectedCompanyIds) {
    throw new Error(
      "The profile is empty. Open the Profile page, fill it in and save it.",
    );
  }

  return { cv, preferences, selectedCompanyIds };
}
