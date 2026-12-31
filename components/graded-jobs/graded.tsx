import { connection } from "next/server";
import { requireUserId } from "@/lib/auth/current-user";
import { getGradedJobs } from "@/lib/database/grades";
import { getUserAddedJobs } from "@/lib/database/user-added-jobs";
import { GradedView } from "./graded-view";

// Runs on the server and hands the jobs to GradedView, which runs in the browser.
export async function Graded() {
  await connection(); // reads the database on every visit, as in Inbox

  const userId = await requireUserId();
  const [jobs, userAddedJobs] = await Promise.all([
    getGradedJobs(userId),
    getUserAddedJobs(userId),
  ]);

  return <GradedView jobs={jobs} userAddedJobs={userAddedJobs} />;
}
