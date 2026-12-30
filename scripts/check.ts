import { parseArgs } from "node:util";
import { checkCompanies } from "../lib/job-check/check-companies";
import { db } from "../lib/database/db";
import { getOwnerId } from "../lib/database/users";

// parseArgs stops on an unknown option or extra value, so a typo can't
// start a check of every job.
const { values } = parseArgs({
  options: { limit: { type: "string" }, recheck: { type: "boolean" } },
});
const limit = values.limit === undefined ? undefined : Number(values.limit);

if (limit !== undefined && (!Number.isInteger(limit) || limit < 1)) {
  throw new Error("--limit must be a whole number, e.g. --limit 20");
}

async function main() {
  try {
    await checkCompanies({
      userId: await getOwnerId(),
      limit,
      recheck: values.recheck ? "all" : "none",
    });
  } finally {
    // An open database connection would keep the command running.
    await db.$client.end();
  }
}

main();
