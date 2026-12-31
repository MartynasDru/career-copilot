import { connection } from "next/server";
import { getInboxJobs } from "@/lib/database/inbox";
import { requireUserId } from "@/lib/auth/current-user";

/** The number of jobs waiting for a grade, shown in the menu. */
export async function InboxCount() {
  await connection(); // reads the database on every visit, as in Inbox

  const jobs = await getInboxJobs(await requireUserId());

  if (jobs.length === 0) return null;

  return (
    <span className="text-accent">
      {jobs.length}
      <span className="sr-only"> to grade</span>
    </span>
  );
}
