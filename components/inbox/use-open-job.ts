import { useSearchParams } from "next/navigation";
import { useState } from "react";
import type { InboxJob } from "@/lib/database/inbox";
import { getJobAddress } from "./job-address";

/** Finds the job to show: the one in the address, or else the first one. */
export function useOpenJob(jobs: InboxJob[]) {
  const idInAddress = Number(useSearchParams().get("job"));
  const jobInAddress = jobs.find((job) => job.id === idInAddress);

  // Remembers which job was first. New jobs go to the top of the list, and
  // without this they would replace the job the user is reading.
  const [firstJobId, setFirstJobId] = useState(jobs[0]?.id);
  const firstJob = jobs.find((job) => job.id === firstJobId) ?? jobs[0];

  if (firstJob?.id !== firstJobId) {
    setFirstJobId(firstJob?.id); // the remembered job has left the inbox
  }

  const openJob = jobInAddress ?? firstJob;

  /** Opens the job below the open one. Below the last job, it goes back to the list. */
  function openNextJob() {
    const nextJob = jobs[jobs.indexOf(openJob) + 1];

    // "Replace", so the back button returns to the list and not to a graded job.
    window.history.replaceState(null, "", getJobAddress(nextJob?.id ?? null));
  }

  return {
    openJob,
    isInAddress: jobInAddress !== undefined,
    openNextJob,
  };
}
