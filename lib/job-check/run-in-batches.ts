// How many jobs are handled at the same time.
const BATCH_SIZE = 10;

/** Runs `action` for every job, 10 at a time. Returns how many failed. */
export async function runInBatches<T extends { title: string }>(
  jobs: T[],
  action: (job: T) => Promise<void>,
) {
  let failed = 0;

  async function runOne(job: T) {
    // Caught here, so one failed job doesn't stop the others.
    try {
      await action(job);
    } catch (error) {
      failed++;
      console.error(`"${job.title}" failed:`, error);
    }
  }

  for (let i = 0; i < jobs.length; i += BATCH_SIZE) {
    await Promise.all(jobs.slice(i, i + BATCH_SIZE).map(runOne));
  }

  return failed;
}
