import { getAd, getJobs, type Job } from "./greenhouse";
import { getCheckedIds, getOwnerId, saveAnswer, saveJob } from "./saved-jobs";
import { checkJob } from "./skills";

// How many jobs are checked at the same time.
const BATCH_SIZE = 10;

type Options = {
  boardId: string;
  company: string;
  /** The most jobs to send to Claude. Without it, all new jobs are sent. */
  limit?: number;
};

/** Sends one company's new jobs to Claude and saves each answer as it arrives. */
export async function checkNewJobs({ boardId, company, limit }: Options) {
  const userId = await getOwnerId();
  const [jobs, checkedIds] = await Promise.all([
    getJobs(boardId),
    getCheckedIds(userId, company),
  ]);

  const newJobs = jobs.filter((job) => !checkedIds.has(String(job.id)));
  const jobsToCheck = newJobs.slice(0, limit);
  let failed = 0;

  async function checkOneJob(job: Job) {
    // Caught here, so one failed job doesn't stop the others. It gets no
    // answer, so the next check tries it again.
    try {
      const ad = await getAd(boardId, job.id);
      const jobId = await saveJob({
        company,
        externalId: String(job.id),
        title: job.title,
        location: job.location,
        url: job.url,
        adText: ad.text,
        salary: ad.salary,
      });
      const answer = await checkJob(ad.text, job.title, job.location);
      await saveAnswer(userId, jobId, answer);
    } catch (error) {
      failed++;
      console.error(`Couldn't check "${job.title}":`, error);
    }
  }

  for (let i = 0; i < jobsToCheck.length; i += BATCH_SIZE) {
    await Promise.all(jobsToCheck.slice(i, i + BATCH_SIZE).map(checkOneJob));
  }

  return {
    alreadyChecked: jobs.length - newJobs.length,
    checked: jobsToCheck.length - failed,
    failed,
    left: newJobs.length - jobsToCheck.length,
  };
}
