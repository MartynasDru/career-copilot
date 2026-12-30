import { z } from "zod";
import { getOwnerId } from "@/lib/database/users";
import { runDailyCheck } from "@/lib/job-check/run-daily-check";

// The most seconds the server may work on one check. The lock in check-state.ts
// has to last longer than this.
export const maxDuration = 300;

const CheckRequest = z.object({
  /** The user's local date, because the server is in another time zone. */
  today: z.iso.date(),
});

/**
 * Runs the day's check. This is a web address and not a server action, because
 * the browser runs actions one by one, so grading would wait for the check.
 */
export async function POST(request: Request) {
  const body = CheckRequest.safeParse(await request.json().catch(() => null));

  if (!body.success) {
    return Response.json({ error: "Wrong date" }, { status: 400 });
  }

  const status = await runDailyCheck(await getOwnerId(), body.data.today);

  return Response.json({ status });
}
