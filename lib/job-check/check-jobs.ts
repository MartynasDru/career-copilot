import { runInBatches } from "../shared/run-in-batches";
import { getUncheckedJobs, saveClaudeVerdict } from "../database/jobs";
import { askClaudeAboutJob } from "./ask-claude";
import { PastGrade } from "../database/past-grades";
import type { CvAndPreferences } from "./profile";

type Options = {
  userId: number;
  company: string;
  pastGrades: PastGrade[];
  profile: CvAndPreferences;
  /** The most jobs to send to Claude. Without it, all unchecked jobs are sent. */
  limit?: number;
};

/** Sends saved jobs this user has no verdict for to Claude, and saves each verdict as it arrives. */
export async function checkJobs({
  userId,
  company,
  limit,
  pastGrades,
  profile,
}: Options) {
  const uncheckedJobs = await getUncheckedJobs(userId, company);
  const jobsToCheck = uncheckedJobs.slice(0, limit);

  // A failed job gets no verdict, so the next check tries it again.
  const failed = await runInBatches(jobsToCheck, async (job) => {
    const verdict = await askClaudeAboutJob(
      job.adText,
      job.title,
      job.location,
      pastGrades,
      profile,
    );
    await saveClaudeVerdict(userId, job.id, verdict);
  });

  return {
    checked: jobsToCheck.length - failed,
    failed,
    left: uncheckedJobs.length - jobsToCheck.length,
  };
}
