import { connection } from "next/server";
import { getUserAddedJobs } from "@/lib/database/user-added-jobs";
import { getGradedJobs } from "@/lib/database/grades";
import { requireUserId } from "@/lib/auth/current-user";
import { FilteredJobs } from "./filtered-jobs";

// Runs on the server and hands the jobs to FilteredJobs, which runs in the browser.
export async function GradedJobs() {
  await connection(); // reads the database on every visit, as in Inbox

  const userId = await requireUserId();
  const [jobs, userAddedJobs] = await Promise.all([
    getGradedJobs(userId),
    getUserAddedJobs(userId),
  ]);

  return <FilteredJobs jobs={jobs} userAddedJobs={userAddedJobs} />;
}
