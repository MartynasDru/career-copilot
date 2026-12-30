import { connection } from "next/server";
import { getCompanies } from "@/lib/database/companies";
import { getProfile } from "@/lib/database/profile";
import { requireUserId } from "@/lib/auth/current-user";
import { ProfileForm } from "./profile-form";

// Runs on the server and hands the saved profile to ProfileForm, which runs in the browser.
export async function Profile() {
  await connection(); // reads the database on every visit, as in Inbox

  const [profile, companies] = await Promise.all([
    getProfile(await requireUserId()),
    getCompanies(),
  ]);

  return (
    <ProfileForm
      profile={profile}
      // Only what the form shows is sent to the browser.
      companies={companies.map(({ id, name }) => ({ id, name }))}
    />
  );
}
