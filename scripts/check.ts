import { parseArgs } from "node:util";
import { checkJobs } from "../lib/job-check/check-jobs";
import { db } from "../lib/database/db";
import { fetchNewJobs } from "../lib/job-check/fetch-new-jobs";
import { getOwnerId } from "../lib/database/users";

// Temporary: the company list replaces these in COPILOT-8.
const BOARD_ID = "anthropic";
const COMPANY = "Anthropic";

// parseArgs stops on an unknown option or extra value, so a typo can't
// start a check of every job.
const { values } = parseArgs({ options: { limit: { type: "string" } } });
const limit = values.limit === undefined ? undefined : Number(values.limit);

if (limit !== undefined && (!Number.isInteger(limit) || limit < 1)) {
  throw new Error("--limit must be a whole number, e.g. --limit 20");
}

async function main() {
  try {
    console.log("Fetching jobs…");
    const fetched = await fetchNewJobs({ boardId: BOARD_ID, company: COMPANY });
    console.log(`Skipped, already saved: ${fetched.alreadySaved}`);
    console.log(`Saved now: ${fetched.saved}`);
    console.log(`Failed, will be tried again: ${fetched.failed}`);

    console.log("Checking jobs…");
    const userId = await getOwnerId();
    const result = await checkJobs({ userId, company: COMPANY, limit });
    console.log(`Checked now: ${result.checked}`);
    console.log(`Failed, will be tried again: ${result.failed}`);
    console.log(`Left for the next check: ${result.left}`);
  } finally {
    // An open database connection would keep the command running.
    await db.$client.end();
  }
}

main();
