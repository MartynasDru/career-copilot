import { getAd, type Job } from "./greenhouse";
import { checkJob } from "./skills";

// Each check is a paid Claude call.
const JOB_LIMIT = 10;

type Answer = Awaited<ReturnType<typeof checkJob>>;

export type CheckedJob = {
  job: Job;
  /** What the check found, or null if the job couldn't be checked. */
  check: (Answer & { salary: string | null }) | null;
};

/** Checks the first 10 jobs: relevant ones come first, failed checks last. */
export async function checkFirstJobs(
  boardId: string,
  jobs: Job[],
): Promise<CheckedJob[]> {
  // Promise.all runs the checks at the same time, instead of one by one.
  const checkedJobs = await Promise.all(
    jobs.slice(0, JOB_LIMIT).map((job) => checkOneJob(boardId, job)),
  );

  // Temporary: COPILOT-9 shows the newest first, so the order can't reveal the answer.
  // Jobs in the same group keep their order from the feed.
  return checkedJobs.sort((a, b) => sortGroup(a) - sortGroup(b));
}

async function checkOneJob(boardId: string, job: Job): Promise<CheckedJob> {
  // Caught here, so one failed job doesn't take down the others.
  try {
    const ad = await getAd(boardId, job.id);
    const answer = await checkJob(ad.text, job.title, job.location);
    return { job, check: { ...answer, salary: ad.salary } };
  } catch (error) {
    console.error(error);
    return { job, check: null };
  }
}

function sortGroup({ check }: CheckedJob) {
  if (!check) return 2;
  return check.relevant ? 0 : 1;
}
