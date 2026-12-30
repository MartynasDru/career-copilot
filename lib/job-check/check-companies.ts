import { getCompanies } from "../database/companies";
import { addCloseMisses } from "./add-close-misses";
import { checkJobs } from "./check-jobs";
import { fetchNewJobs } from "../fetch-jobs/fetch-new-jobs";
import { getPastGrades } from "../database/past-grades";

type Options = {
  userId: number;
  /** The most jobs to send to Claude per company, so the first one can't use up the whole limit. */
  limit?: number;
};

/** Fetches and checks the jobs of every company in the table, and prints the results. */
export async function checkCompanies({ userId, limit }: Options) {
  const companies = await getCompanies();

  if (companies.length === 0) {
    throw new Error(
      "The companies table is empty. Run `npm run companies` first.",
    );
  }

  const pastGrades = await getPastGrades(userId);

  for (const company of companies) {
    const { name } = company;

    // Caught here, so one broken feed doesn't stop the other companies.
    try {
      const { saved } = await fetchNewJobs(company);
      console.log(`${name}: ${saved} new jobs`);
    } catch (error) {
      console.error(`${name}: couldn't fetch new jobs`, error);
    }

    // Runs even if the feed failed, because earlier jobs may still need a verdict.
    const { checked, left } = await checkJobs({
      userId,
      company: name,
      limit,
      pastGrades,
    });
    console.log(`${name}: ${checked} checked, ${left} left`);
  }

  // Runs last, because the number to add depends on how many jobs Claude picked.
  const added = await addCloseMisses(userId);
  console.log(`Inbox: ${added} close misses added`);
}
