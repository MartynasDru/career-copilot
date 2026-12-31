import { connection } from "next/server";
import { getLastCheckDay } from "@/lib/database/check-state";
import { getInboxJobs } from "@/lib/database/inbox";
import { requireUserId } from "@/lib/auth/current-user";
import { DailyCheck } from "./daily-check";
import { InboxView } from "./inbox-view";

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
    <InboxView jobs={jobs}>
      <DailyCheck lastCheckDay={lastCheckDay}>
        {jobs.length === 0 && (
          <p className="px-5 pt-5">
            No new jobs to grade. To see more, add more companies to your list.
          </p>
        )}
      </DailyCheck>
    </InboxView>
  );
}
