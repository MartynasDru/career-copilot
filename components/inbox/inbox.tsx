import { connection } from "next/server";
import { getLastCheckDay } from "@/lib/database/check-state";
import { getInboxJobs } from "@/lib/database/inbox";
import { requireUserId } from "@/lib/auth/current-user";
import { DailyCheck } from "./daily-check";
import { InboxCard } from "./inbox-card";

// Runs on the server, so it can wait for the jobs without useEffect.
export async function Inbox() {
  // Reads the database on every visit. Without this, Next.js could read it
  // once while building the app and never show newer jobs.
  await connection();

  const userId = await requireUserId();
  const [jobs, lastCheckDay] = await Promise.all([
    getInboxJobs(userId),
    getLastCheckDay(userId),
  ]);

  return (
    <>
      <DailyCheck lastCheckDay={lastCheckDay}>
        {jobs.length === 0 && (
          <p className="mt-6">
            No new jobs to grade. To see more, add more companies to your list.
          </p>
        )}
      </DailyCheck>
      {jobs.length > 0 && (
        <ul className="mt-6 space-y-4">
          {jobs.map((job) => (
            <InboxCard key={job.id} job={job} />
          ))}
        </ul>
      )}
    </>
  );
}
