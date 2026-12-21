import { connection } from "next/server";
import { getGradedJobs } from "@/lib/database/grades";
import { getOwnerId } from "@/lib/database/users";
import { GradedJobs } from "./graded-jobs";

// Runs on the server and hands the jobs to GradedJobs, which runs in the browser.
export async function GradedList() {
  await connection(); // reads the database on every visit, as in JobList

  return <GradedJobs jobs={await getGradedJobs(await getOwnerId())} />;
}
