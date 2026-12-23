import { connection } from "next/server";
import { getAddedAds } from "@/lib/database/added-ads";
import { getGradedJobs } from "@/lib/database/grades";
import { getOwnerId } from "@/lib/database/users";
import { FilteredJobs } from "./filtered-jobs";

// Runs on the server and hands the jobs to FilteredJobs, which runs in the browser.
export async function GradedJobs() {
  await connection(); // reads the database on every visit, as in Inbox

  const userId = await getOwnerId();
  const [jobs, addedAds] = await Promise.all([
    getGradedJobs(userId),
    getAddedAds(userId),
  ]);

  return <FilteredJobs jobs={jobs} addedAds={addedAds} />;
}
