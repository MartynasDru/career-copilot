export type Job = {
  id: number;
  title: string;
  url: string;
};

// The parts of Greenhouse's reply we use. The real one has more fields.
type GreenhouseReply = {
  jobs: { id: number; title: string; absolute_url: string }[];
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
    url: job.absolute_url,
  }));
}
