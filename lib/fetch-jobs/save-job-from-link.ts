import { getCompanies } from "../database/companies";
import { findFeedJob, saveJob } from "../database/jobs";
import { getJobId, loadJob, parseJobLink } from "../job-boards/load-ad";

/**
 * Saves the job behind a link if it belongs to a company in our table, e.g. one
 * posted after the last check. Returns null for any other link.
 */
export async function saveJobFromLink(link: string) {
  const jobId = getJobId(link);

  if (!jobId) {
    return null;
  }

  const jobLink = parseJobLink(link);
  const companies = (await getCompanies()).filter(({ board, boardId }) =>
    jobLink
      ? board === jobLink.board &&
        boardId.toLowerCase() === jobLink.boardId.toLowerCase()
      : // A "gh_jid" link doesn't name the board, so every Greenhouse one is tried.
        board === "greenhouse",
  );

  for (const { name, board, boardId } of companies) {
    const job = await loadJob({ board, boardId, jobId });

    if (job) {
      const { id, ...details } = job;
      await saveJob({ company: name, externalId: id, ...details });

      return findFeedJob(job.url, id);
    }
  }

  return null;
}
