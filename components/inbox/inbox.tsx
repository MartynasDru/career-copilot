import { connection } from "next/server";
import { getInboxJobs } from "@/lib/database/inbox";
import { getOwnerId } from "@/lib/database/users";
import { InboxCard } from "./inbox-card";

// Runs on the server, so it can wait for the jobs without useEffect.
export async function Inbox() {
  // Reads the database on every visit. Without this, Next.js could read it
  // once while building the app and never show newer jobs.
  await connection();

  const jobs = await getInboxJobs(await getOwnerId());

  if (jobs.length === 0) {
    return (
      <p className="mt-6">
        No new jobs to grade. To see more, add more companies to your list.
      </p>
    );
  }

  return (
    <ul className="mt-6 space-y-4">
      {jobs.map((job) => (
        <InboxCard key={job.id} job={job} />
      ))}
    </ul>
  );
}
