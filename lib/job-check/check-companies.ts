import { getCompanies } from "../database/companies";
import { addCloseMisses } from "./add-close-misses";
import { checkJobs } from "./check-jobs";
import type { Recheck } from "../database/jobs";
import { fetchNewJobs } from "../fetch-jobs/fetch-new-jobs";
import { getPastGrades } from "../database/past-grades";
import { getFilledProfile } from "./profile";

type Options = {
  userId: number;
  /** The most jobs to send to Claude per company, so the first one can't use up the whole limit. */
  limit?: number;
  /** Which ungraded jobs that were checked before to check again. */
  recheck?: Recheck;
};

/** Fetches and checks the jobs of every company the user selected, and prints the results. */
export async function checkCompanies({ userId, limit, recheck }: Options) {
  const companies = await getCompanies();

  if (companies.length === 0) {
    throw new Error(
      "The companies table is empty. Run `npm run companies` first.",
    );
  }

  const profile = await getFilledProfile(userId);
  const selectedCompanies = companies.filter(({ id }) =>
    profile.selectedCompanyIds.includes(id),
  );

  // Happens when every selected company was removed from the table.
  if (selectedCompanies.length === 0) {
    throw new Error(
      "No companies are selected. Choose some on the Profile page.",
    );
  }

  const pastGrades = await getPastGrades(userId);

  for (const company of selectedCompanies) {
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
      profile,
      recheck,
    });
    console.log(`${name}: ${checked} checked, ${left} left`);
  }

  // Runs last, because the number to add depends on how many jobs Claude picked.
  const added = await addCloseMisses(userId);
  console.log(`Inbox: ${added} close misses added`);
}
