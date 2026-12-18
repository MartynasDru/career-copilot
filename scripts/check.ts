import { parseArgs } from "node:util";
import { checkNewJobs } from "../lib/check-new-jobs";
import { db } from "../lib/db";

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
    console.log("Checking jobs…");
    const result = await checkNewJobs({
      boardId: BOARD_ID,
      company: COMPANY,
      limit,
    });
    console.log(`Skipped, already checked: ${result.alreadyChecked}`);
    console.log(`Checked now: ${result.checked}`);
    console.log(`Failed, will be tried again: ${result.failed}`);
    console.log(`New jobs left for the next check: ${result.left}`);
  } finally {
    // An open database connection would keep the command running.
    await db.$client.end();
  }
}

main();
