import { convert } from "html-to-text";
import { formatPayRange, toPlainText, type Job } from "./job";

// The parts of Greenhouse's reply we use. The real one has more fields.
type GreenhouseReply = { jobs: GreenhouseJob[] };

type GreenhouseJob = {
  id: number;
  title: string;
  absolute_url: string;
  location: { name: string };
  content: string;
  pay_input_ranges?: PayRange[];
};

type PayRange = {
  min_cents: number;
  max_cents: number;
  currency_type: string;
};

/** Gets all open jobs of one company with their full ads. `boardId` is its name in Greenhouse links. */
export async function getGreenhouseJobs(boardId: string): Promise<Job[]> {
  // Greenhouse only sends the ad text when asked with content, and the salary
  // with pay_transparency. One request per ad would be refused as too many.
  const response = await fetch(
    `https://boards-api.greenhouse.io/v1/boards/${boardId}/jobs?content=true&pay_transparency=true`,
  );

  // Without this, a broken feed could look like a company with no open jobs.
  if (!response.ok) {
    throw new Error(
      `Greenhouse feed "${boardId}" failed with status ${response.status}`,
    );
  }

  const reply: GreenhouseReply = await response.json();

  return reply.jobs.map(toJob);
}

/** Gets one job with its full ad. Throws if the job doesn't exist or was taken down. */
export async function getGreenhouseJob(
  boardId: string,
  jobId: string,
): Promise<Job> {
  const response = await fetch(
    `https://boards-api.greenhouse.io/v1/boards/${boardId}/jobs/${jobId}?pay_transparency=true`,
  );

  if (!response.ok) {
    throw new Error(
      `Greenhouse job "${jobId}" of "${boardId}" failed with status ${response.status}`,
    );
  }

  return toJob(await response.json());
}

function toJob(job: GreenhouseJob): Job {
  return {
    id: String(job.id),
    title: job.title.trim(), // some real titles have stray spaces
    location: job.location.name.trim(),
    url: job.absolute_url,
    adText: toPlainText(restoreTags(job.content)),
    salary: formatSalary(job.pay_input_ranges ?? []),
  };
}

/** Returns e.g. "$100,000 – $120,000", or null if the ad states no salary. */
function formatSalary(ranges: PayRange[]) {
  if (ranges.length === 0) {
    return null;
  }

  // An ad can have several ranges, e.g. one per country.
  return ranges
    .map(({ min_cents, max_cents, currency_type }) =>
      formatPayRange(min_cents / 100, max_cents / 100, currency_type),
    )
    .join(", ");
}

/** Greenhouse sends "&lt;p&gt;" instead of "<p>". This turns it back into normal HTML. */
function restoreTags(content: string) {
  return convert(content, { wordwrap: false });
}
