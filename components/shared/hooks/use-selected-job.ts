import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { getJobAddress } from "../utils";

/** Finds the job to show: the one in the address, or else the first one. */
export function useSelectedJob<Job extends { id: number | string }>(
  jobs: Job[],
  /** The address of the page, e.g. "/graded". */
  page: string,
) {
  const idInAddress = useSearchParams().get("job");
  const jobInAddress = jobs.find((job) => String(job.id) === idInAddress);

  // Remembers which job was first. New jobs go to the top of the list, and
  // without this they would replace the job the user is reading.
  const [firstJobId, setFirstJobId] = useState(jobs[0]?.id);
  const firstJob = jobs.find((job) => job.id === firstJobId) ?? jobs[0];

  if (firstJob?.id !== firstJobId) {
    setFirstJobId(firstJob?.id); // the remembered job has left the list
  }

  const selectedJob = jobInAddress ?? firstJob;

  /** Opens the job below the selected one. Below the last job, it goes back to the list. */
  function selectNextJob() {
    const nextJob = jobs[jobs.indexOf(selectedJob) + 1];

    // "Replace", so the back button returns to the list and not to the last job.
    window.history.replaceState(
      null,
      "",
      getJobAddress(page, nextJob?.id ?? null),
    );
  }

  return {
    selectedJob,
    /** True if the address has no job, so this is just the first one. */
    isDefaultJob: jobInAddress === undefined,
    selectNextJob,
  };
}
