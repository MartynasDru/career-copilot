import { getAd, getJobs } from "./greenhouse";
import { runInBatches } from "./run-in-batches";
import { getSavedIds, saveJob } from "./saved-jobs";

type Options = {
  boardId: string;
  company: string;
};

/** Saves one company's new jobs with their full ads. They are shared by all users. */
export async function fetchNewJobs({ boardId, company }: Options) {
  const [jobs, savedIds] = await Promise.all([
    getJobs(boardId),
    getSavedIds(company),
  ]);
  const newJobs = jobs.filter((job) => !savedIds.has(String(job.id)));

  // A failed job isn't saved, so the next fetch tries it again.
  const failed = await runInBatches(newJobs, async (job) => {
    const ad = await getAd(boardId, job.id);
    await saveJob({
      company,
      externalId: String(job.id),
      title: job.title,
      location: job.location,
      url: job.url,
      adText: ad.text,
      salary: ad.salary,
    });
  });

  return {
    alreadySaved: jobs.length - newJobs.length,
    saved: newJobs.length - failed,
    failed,
  };
}
