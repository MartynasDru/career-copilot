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

type PayRange = {
  min_cents: number;
  max_cents: number;
  currency_type: string;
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

/** Gets the full ad of one job: its text without any HTML, and its salary. */
export async function getAd(boardId: string, jobId: number) {
  // Greenhouse only sends the salary when asked with pay_transparency.
  const response = await fetch(
    `https://boards-api.greenhouse.io/v1/boards/${boardId}/jobs/${jobId}?pay_transparency=true`,
  );

  if (!response.ok) {
    throw new Error(
      `Greenhouse ad ${jobId} from "${boardId}" failed with status ${response.status}`,
    );
  }

  const reply: { content: string; pay_input_ranges?: PayRange[] } =
    await response.json();

  return {
    text: toPlainText(reply.content),
    salary: formatSalary(reply.pay_input_ranges ?? []),
  };
}

/** Returns e.g. "$100,000 – $120,000", or null if the ad states no salary. */
function formatSalary(ranges: PayRange[]) {
  if (ranges.length === 0) {
    return null;
  }

  // An ad can have several ranges, e.g. one per country.
  return ranges
    .map(({ min_cents, max_cents, currency_type }) => {
      const format = new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: currency_type,
        trailingZeroDisplay: "stripIfInteger", // "$100", but still "$22.50"
      });
      const min = format.format(min_cents / 100);
      const max = format.format(max_cents / 100);
      return min === max ? min : `${min} – ${max}`;
    })
    .join(", ");
}

function toPlainText(content: string) {
  // Greenhouse sends "&lt;p&gt;" instead of "<p>", so the first pass only
  // restores the tags and the second one turns them into text.
  const html = convert(content, { wordwrap: false });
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
