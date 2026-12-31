import { connection } from "next/server";
import { requireUserId } from "@/lib/auth/current-user";
import { getGradedJobs } from "@/lib/database/grades";
import { getUserAddedJobs } from "@/lib/database/user-added-jobs";
import { MenuCount } from "../menu/menu-count";

/** The number of jobs on the Graded page, shown in the menu. */
export async function GradedCount() {
  await connection(); // reads the database on every visit, as in Inbox

  const userId = await requireUserId();
  const [jobs, userAddedJobs] = await Promise.all([
    getGradedJobs(userId),
    getUserAddedJobs(userId),
  ]);

  return (
    <MenuCount count={jobs.length + userAddedJobs.length} label="graded" />
  );
}
