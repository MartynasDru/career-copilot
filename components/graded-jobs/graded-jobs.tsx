import { connection } from "next/server";
import { getGradedJobs } from "@/lib/database/grades";
import { getOwnerId } from "@/lib/database/users";
import { FilteredJobs } from "./filtered-jobs";

// Runs on the server and hands the jobs to FilteredJobs, which runs in the browser.
export async function GradedJobs() {
  await connection(); // reads the database on every visit, as in Inbox

  return <FilteredJobs jobs={await getGradedJobs(await getOwnerId())} />;
}
