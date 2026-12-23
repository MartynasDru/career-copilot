import type { Company } from "../database/companies";
import { getAshbyJobs } from "./ashby";
import { getGreenhouseJob } from "./greenhouse";
import type { Job } from "./job";

/** Where a job lives: its board, the company's name there and the job's id. */
type JobLink = Pick<Company, "board" | "boardId"> & { jobId: string };

const greenhouseHosts = [
  "job-boards.greenhouse.io",
  "job-boards.eu.greenhouse.io",
  "boards.greenhouse.io", // older links
  "boards.eu.greenhouse.io",
];

/** Reads a Greenhouse or Ashby job link. Returns null for any other link. */
export function parseJobLink(link: string): JobLink | null {
  const url = URL.parse(link.trim());

  if (!url) {
    return null;
  }

  // E.g. "/bluefox/jobs/123" becomes ["bluefox", "jobs", "123"].
  const parts = url.pathname.split("/").filter(Boolean);

  if (greenhouseHosts.includes(url.hostname)) {
    const [boardId, jobs, jobId] = parts;

    return jobs === "jobs" && /^\d+$/.test(jobId)
      ? { board: "greenhouse", boardId, jobId }
      : null;
  }

  if (url.hostname === "jobs.ashbyhq.com") {
    const [boardId, jobId] = parts;

    return jobId ? { board: "ashby", boardId, jobId } : null;
  }

  return null;
}

/**
 * Loads the ad behind a Greenhouse or Ashby link. Returns null if the link is
 * from another site or the ad can't be loaded, so the user can paste its text.
 */
export async function loadAd(link: string): Promise<Job | null> {
  const jobLink = parseJobLink(link);

  if (!jobLink) {
    return null;
  }

  const { board, boardId, jobId } = jobLink;

  try {
    if (board === "greenhouse") {
      return await getGreenhouseJob(boardId, jobId);
    }

    // The Ashby feed we use sends the whole list, so the job is picked out of it.
    const jobs = await getAshbyJobs(boardId);
    return jobs.find((job) => job.id === jobId) ?? null;
  } catch (error) {
    console.error("Couldn't load the ad", error);
    return null;
  }
}
