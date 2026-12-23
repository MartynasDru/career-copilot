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

/** Returns the job board's id of the job, or null if the link doesn't contain one. */
export function getJobId(link: string) {
  const jobLink = parseJobLink(link);

  if (jobLink) {
    return jobLink.jobId;
  }

  // Companies that show Greenhouse jobs on their own site put the id in the
  // link as "gh_jid". It doesn't say which company's board the job is on.
  const id = URL.parse(link.trim())?.searchParams.get("gh_jid");

  return id && /^\d+$/.test(id) ? id : null;
}

/**
 * Loads the ad behind a Greenhouse or Ashby link. Returns null if the link is
 * from another site or the ad can't be loaded, so the user can paste its text.
 */
export async function loadAd(link: string): Promise<Job | null> {
  const jobLink = parseJobLink(link);

  return jobLink && loadJob(jobLink);
}

/** Loads one job from its board. Returns null if it isn't there or the board fails. */
export async function loadJob({
  board,
  boardId,
  jobId,
}: JobLink): Promise<Job | null> {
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
