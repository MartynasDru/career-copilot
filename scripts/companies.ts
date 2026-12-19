import { readFile } from "node:fs/promises";
import { parseCompanies, saveCompanies } from "../lib/companies";
import { db } from "../lib/db";

async function main() {
  try {
    const list = parseCompanies(await readFile("data/companies.json", "utf8"));
    const result = await saveCompanies(list);
    console.log(`Companies in the table: ${result.saved}`);
    console.log(`Removed from the table: ${result.removed}`);
  } finally {
    // An open database connection would keep the command running.
    await db.$client.end();
  }
}

main();
