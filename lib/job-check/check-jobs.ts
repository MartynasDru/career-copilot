import { runInBatches } from "../shared/run-in-batches";
import {
  getJobsToCheck,
  saveClaudeVerdict,
  type Recheck,
} from "../database/jobs";
import { askClaudeAboutJob } from "./ask-claude";
import { PastGrade } from "../database/past-grades";
import type { CvAndPreferences } from "./profile";

type Options = {
  userId: number;
  company: string;
  pastGrades: PastGrade[];
  profile: CvAndPreferences;
  /** The most jobs to send to Claude. Without it, all of them are sent. */
  limit?: number;
  /** Which ungraded jobs with a verdict to send again. The new verdict replaces the old one. */
  recheck?: Recheck;
};

/** Sends saved jobs to Claude, and saves each verdict as it arrives. */
export async function checkJobs({
  userId,
  company,
  limit,
  pastGrades,
  profile,
  recheck,
}: Options) {
  const allJobs = await getJobsToCheck(userId, company, recheck);
  const jobsToCheck = allJobs.slice(0, limit);

  // A failed job gets no new verdict, so the next check tries it again.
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
    left: allJobs.length - jobsToCheck.length,
  };
}
