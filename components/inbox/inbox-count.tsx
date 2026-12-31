import { connection } from "next/server";
import { getInboxJobs } from "@/lib/database/inbox";
import { requireUserId } from "@/lib/auth/current-user";
import { MenuCount } from "../menu/menu-count";

/** The number of jobs waiting for a grade, shown in the menu. */
export async function InboxCount() {
  await connection(); // reads the database on every visit, as in Inbox

  const jobs = await getInboxJobs(await requireUserId());

  return <MenuCount count={jobs.length} label="to grade" isHighlighted />;
}
