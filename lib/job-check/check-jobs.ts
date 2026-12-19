import { runInBatches } from "./run-in-batches";
import { getUncheckedJobs, saveAnswer } from "../database/jobs";
import { askClaudeAboutJob } from "./ask-claude";

type Options = {
  userId: number;
  company: string;
  /** The most jobs to send to Claude. Without it, all unchecked jobs are sent. */
  limit?: number;
};

/** Sends saved jobs this user has no answer for to Claude, and saves each answer as it arrives. */
export async function checkJobs({ userId, company, limit }: Options) {
  const uncheckedJobs = await getUncheckedJobs(userId, company);
  const jobsToCheck = uncheckedJobs.slice(0, limit);

  // A failed job gets no answer, so the next check tries it again.
  const failed = await runInBatches(jobsToCheck, async (job) => {
    const answer = await askClaudeAboutJob(job.adText, job.title, job.location);
    await saveAnswer(userId, job.id, answer);
  });

  return {
    checked: jobsToCheck.length - failed,
    failed,
    left: uncheckedJobs.length - jobsToCheck.length,
  };
}
