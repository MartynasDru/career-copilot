import { afterEach, expect, test, vi } from "vitest";
import { getGreenhouseJob, getGreenhouseJobs } from "../greenhouse";

// Replaces the real fetch, so tests never use the network.
function fakeFetch(response: Response) {
  const fetchMock = vi.fn().mockResolvedValue(response);
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

// One job as Greenhouse sends it.
function makeReplyJob(fields: object) {
  return {
    id: 1,
    title: "Frontend Engineer",
    absolute_url: "https://example.com/bluefox/jobs/1",
    location: { name: "Vilnius" },
    content: "Bluefox ad",
    ...fields,
  };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

test("turns a Greenhouse reply into jobs with their full ads", async () => {
  const fetchMock = fakeFetch(
    Response.json({
      jobs: [
        makeReplyJob({
          pay_input_ranges: [
            { min_cents: 10000000, max_cents: 12000000, currency_type: "USD" },
          ],
        }),
        makeReplyJob({
          id: 2,
          title: " Product Designer ",
          absolute_url: "https://example.com/bluefox/jobs/2",
          location: { name: "Remote" },
          content: "Another ad",
        }),
      ],
    }),
  );

  const jobs = await getGreenhouseJobs("bluefox");

  expect(fetchMock).toHaveBeenCalledWith(
    "https://boards-api.greenhouse.io/v1/boards/bluefox/jobs?content=true&pay_transparency=true",
  );
  expect(jobs).toEqual([
    {
      id: "1",
      title: "Frontend Engineer",
      location: "Vilnius",
      url: "https://example.com/bluefox/jobs/1",
      adText: "Bluefox ad",
      salary: "$100,000 – $120,000",
    },
    {
      id: "2",
      title: "Product Designer",
      location: "Remote",
      url: "https://example.com/bluefox/jobs/2",
      adText: "Another ad",
      salary: null,
    },
  ]);
});

test("throws when the feed fails, instead of returning no jobs", async () => {
  fakeFetch(new Response("Not found", { status: 404 }));

  await expect(getGreenhouseJobs("bluefox")).rejects.toThrow(
    'Greenhouse feed "bluefox" failed with status 404',
  );
});

test("gets one job with its full ad", async () => {
  const fetchMock = fakeFetch(Response.json(makeReplyJob({})));

  const job = await getGreenhouseJob("bluefox", "1");

  expect(fetchMock).toHaveBeenCalledWith(
    "https://boards-api.greenhouse.io/v1/boards/bluefox/jobs/1?pay_transparency=true",
  );
  expect(job).toMatchObject({ id: "1", adText: "Bluefox ad" });
});

test("throws when one job can't be found", async () => {
  fakeFetch(new Response("Not found", { status: 404 }));

  await expect(getGreenhouseJob("bluefox", "1")).rejects.toThrow(
    'Greenhouse job "1" of "bluefox" failed with status 404',
  );
});

test("turns an ad's escaped HTML into plain text", async () => {
  fakeFetch(
    Response.json({
      jobs: [
        makeReplyJob({
          content:
            "&lt;h2&gt;About TypeScript&lt;/h2&gt;\n" +
            "&lt;p&gt;Research &amp;amp; design at &lt;a href=&quot;https://example.com&quot;&gt;Bluefox&lt;/a&gt;&lt;/p&gt;\n" +
            "&lt;ul&gt;&lt;li&gt;React&lt;/li&gt;&lt;li&gt;Node.js&lt;/li&gt;&lt;/ul&gt;",
        }),
      ],
    }),
  );

  const [job] = await getGreenhouseJobs("bluefox");

  expect(job.adText.split(/\n+/)).toEqual([
    "About TypeScript",
    "Research & design at Bluefox",
    " * React",
    " * Node.js",
  ]);
});

test.each([
  {
    name: "a range",
    ranges: [
      { min_cents: 10000000, max_cents: 12050000, currency_type: "USD" },
    ],
    salary: "$100,000 – $120,500",
  },
  {
    name: "one fixed amount",
    ranges: [{ min_cents: 2250, max_cents: 2250, currency_type: "EUR" }],
    salary: "€22.50",
  },
  {
    name: "several ranges",
    ranges: [
      { min_cents: 10000000, max_cents: 12000000, currency_type: "USD" },
      { min_cents: 8000000, max_cents: 9000000, currency_type: "GBP" },
    ],
    salary: "$100,000 – $120,000, £80,000 – £90,000",
  },
  { name: "no ranges", ranges: [], salary: null },
  { name: "no salary field", ranges: undefined, salary: null },
])("reads the salary from $name", async ({ ranges, salary }) => {
  fakeFetch(
    Response.json({ jobs: [makeReplyJob({ pay_input_ranges: ranges })] }),
  );

  const [job] = await getGreenhouseJobs("bluefox");

  expect(job.salary).toBe(salary);
});
