import { getGreenhouseJobs } from "../job-boards/greenhouse";
import { runInBatches } from "./run-in-batches";
import { getSavedJobIds, saveJob } from "../database/jobs";

type Options = {
  boardId: string;
  company: string;
};

/** Saves one company's new jobs with their full ads. They are shared by all users. */
export async function fetchNewJobs({ boardId, company }: Options) {
  const [jobs, savedIds] = await Promise.all([
    getGreenhouseJobs(boardId),
    getSavedJobIds(company),
  ]);
  const newJobs = jobs.filter((job) => !savedIds.has(job.id));

  // A failed job isn't saved, so the next fetch tries it again.
  const failed = await runInBatches(newJobs, async (job) => {
    await saveJob({
      company,
      externalId: job.id,
      title: job.title,
      location: job.location,
      url: job.url,
      adText: job.adText,
      salary: job.salary,
    });
  });

  return {
    alreadySaved: jobs.length - newJobs.length,
    saved: newJobs.length - failed,
    failed,
  };
}
