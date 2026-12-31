/** The address that opens a job. Without a job, it is the address of the list. */
export function getJobAddress(jobId: number | null) {
  return jobId === null ? "/" : `/?job=${jobId}`;
}
