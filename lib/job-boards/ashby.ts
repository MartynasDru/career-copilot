import { formatPayRange, toPlainText, type Job } from "./job";

// The parts of Ashby's reply we use. The real one has more fields.
type AshbyReply = {
  jobs: {
    id: string;
    title: string;
    jobUrl: string;
    isListed: boolean;
    location: string;
    secondaryLocations: { location: string }[];
    workplaceType: "OnSite" | "Remote" | "Hybrid" | null;
    descriptionHtml: string;
    compensation: { summaryComponents: PayPart[] } | null;
  }[];
};

type PayPart = {
  compensationType: string; // "Salary", "Bonus", "EquityPercentage"…
  interval: string; // e.g. "1 YEAR" or "1 MONTH"
  currencyCode: string | null;
  minValue: number | null;
  maxValue: number | null;
};

type AshbyJob = AshbyReply["jobs"][number];

/** Gets all open jobs of one company with their full ads. `boardId` is its name in Ashby links. */
export async function getAshbyJobs(boardId: string): Promise<Job[]> {
  // Ashby only sends the salary when asked with includeCompensation.
  const response = await fetch(
    `https://api.ashbyhq.com/posting-api/job-board/${boardId}?includeCompensation=true`,
  );

  // Without this, a broken feed could look like a company with no open jobs.
  if (!response.ok) {
    throw new Error(
      `Ashby feed "${boardId}" failed with status ${response.status}`,
    );
  }

  const reply: AshbyReply = await response.json();

  return (
    reply.jobs
      // Companies can hide a job from their page and share only its link.
      .filter((job) => job.isListed)
      .map((job) => ({
        id: job.id,
        title: job.title.trim(), // some real titles have stray spaces
        location: formatLocation(job),
        url: job.jobUrl,
        adText: toPlainText(job.descriptionHtml),
        salary: formatSalary(job.compensation?.summaryComponents ?? []),
      }))
  );
}

/** Returns e.g. "Vilnius | Kaunas (Hybrid)". Claude needs all of it to check the location. */
function formatLocation({
  location,
  secondaryLocations,
  workplaceType,
}: AshbyJob) {
  const places = [location, ...secondaryLocations.map((l) => l.location)]
    .map((place) => place.trim())
    .join(" | ");

  return workplaceType === "Remote" || workplaceType === "Hybrid"
    ? `${places} (${workplaceType})`
    : places;
}

/** Returns e.g. "€2,400 – €4,200 per month", or null if the ad states no salary. */
function formatSalary(parts: PayPart[]) {
  const salaries = parts.flatMap((part) => {
    const { compensationType, interval, currencyCode, minValue, maxValue } =
      part;

    // Bonuses and shares are listed too, usually without an amount.
    if (
      compensationType !== "Salary" ||
      currencyCode === null ||
      minValue === null ||
      maxValue === null
    ) {
      return [];
    }

    const range = formatPayRange(minValue, maxValue, currencyCode);

    // Yearly pay has no ending, the same as in Greenhouse jobs.
    return interval === "1 YEAR"
      ? range
      : `${range} per ${interval.replace("1 ", "").toLowerCase()}`;
  });

  return salaries.length === 0 ? null : salaries.join(", ");
}
