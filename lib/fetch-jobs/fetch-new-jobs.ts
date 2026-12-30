import type { Company } from "../database/companies";
import { getAshbyJobs } from "../job-boards/ashby";
import { getGreenhouseJobs } from "../job-boards/greenhouse";
import { runInBatches } from "../shared/run-in-batches";
import { getSavedJobIds, saveJob, updateTakenDownJobs } from "../database/jobs";

const boardReaders = {
  greenhouse: getGreenhouseJobs,
  ashby: getAshbyJobs,
};

/**
 * Saves one company's new jobs with their full ads, and marks the ones that
 * left its feed as taken down. Jobs are shared by all users.
 */
export async function fetchNewJobs({ name, board, boardId }: Company) {
  const [jobs, savedIds] = await Promise.all([
    boardReaders[board](boardId),
    getSavedJobIds(name),
  ]);

  // A feed that fails to load throws above, so its jobs aren't marked.
  await updateTakenDownJobs(
    name,
    jobs.map((job) => job.id),
  );

  const newJobs = jobs.filter((job) => !savedIds.has(job.id));

  // A failed job isn't saved, so the next fetch tries it again.
  const failed = await runInBatches(newJobs, async (job) => {
    await saveJob({
      company: name,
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
