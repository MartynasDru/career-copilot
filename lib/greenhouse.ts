import { convert } from "html-to-text";

export type Job = {
  id: number;
  title: string;
  location: string;
  url: string;
};

// The parts of Greenhouse's reply we use. The real one has more fields.
type GreenhouseReply = {
  jobs: {
    id: number;
    title: string;
    absolute_url: string;
    location: { name: string };
  }[];
};

/** Gets all open jobs of one company. `boardId` is its name in Greenhouse links. */
export async function getJobs(boardId: string): Promise<Job[]> {
  const response = await fetch(
    `https://boards-api.greenhouse.io/v1/boards/${boardId}/jobs`,
  );

  // Without this, a broken feed could look like a company with no open jobs.
  if (!response.ok) {
    throw new Error(
      `Greenhouse feed "${boardId}" failed with status ${response.status}`,
    );
  }

  const reply: GreenhouseReply = await response.json();

  return reply.jobs.map((job) => ({
    id: job.id,
    title: job.title.trim(), // some real titles have stray spaces
    location: job.location.name.trim(),
    url: job.absolute_url,
  }));
}

/** Gets the full ad of one job as plain text, without any HTML. */
export async function getAdText(boardId: string, jobId: number) {
  const response = await fetch(
    `https://boards-api.greenhouse.io/v1/boards/${boardId}/jobs/${jobId}`,
  );

  if (!response.ok) {
    throw new Error(
      `Greenhouse ad ${jobId} from "${boardId}" failed with status ${response.status}`,
    );
  }

  const reply: { content: string } = await response.json();

  // Greenhouse sends "&lt;p&gt;" instead of "<p>", so the first pass only
  // restores the tags and the second one turns them into text.
  const html = convert(reply.content, { wordwrap: false });
  return convert(html, {
    wordwrap: false,
    selectors: [
      { selector: "a", options: { ignoreHref: true } },
      { selector: "img", format: "skip" },
      // Headings are written in capitals by default, which would turn
      // "TypeScript" into "TYPESCRIPT".
      ...["h1", "h2", "h3", "h4", "h5", "h6"].map((selector) => ({
        selector,
        options: { uppercase: false },
      })),
    ],
  });
}
