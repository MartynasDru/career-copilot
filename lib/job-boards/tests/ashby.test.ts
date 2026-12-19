import { afterEach, expect, test, vi } from "vitest";
import { getAshbyJobs } from "../ashby";

// Replaces the real fetch, so tests never use the network.
function fakeFetch(response: Response) {
  const fetchMock = vi.fn().mockResolvedValue(response);
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

// One job as Ashby sends it.
function makeReplyJob(fields: object) {
  return {
    id: "job-1",
    title: "Frontend Engineer",
    jobUrl: "https://example.com/redowl/job-1",
    isListed: true,
    location: "Vilnius",
    secondaryLocations: [],
    workplaceType: "OnSite",
    descriptionHtml: "<p>Redowl ad</p>",
    compensation: null,
    ...fields,
  };
}

function makeSalary(fields: object) {
  return {
    compensationType: "Salary",
    interval: "1 YEAR",
    currencyCode: "EUR",
    minValue: 50000,
    maxValue: 60000,
    ...fields,
  };
}

const bonus = makeSalary({
  compensationType: "Bonus",
  minValue: null,
  maxValue: null,
});

afterEach(() => {
  vi.unstubAllGlobals();
});

test("turns an Ashby reply into jobs with their full ads", async () => {
  const fetchMock = fakeFetch(
    Response.json({
      jobs: [
        makeReplyJob({
          title: " Frontend Engineer ",
          descriptionHtml:
            "<h2>About TypeScript</h2><p>Research &amp; design</p>",
          compensation: { summaryComponents: [makeSalary({})] },
        }),
      ],
    }),
  );

  const jobs = await getAshbyJobs("redowl");

  expect(fetchMock).toHaveBeenCalledWith(
    "https://api.ashbyhq.com/posting-api/job-board/redowl?includeCompensation=true",
  );
  expect(jobs).toEqual([
    {
      id: "job-1",
      title: "Frontend Engineer",
      location: "Vilnius",
      url: "https://example.com/redowl/job-1",
      adText: expect.stringMatching(/^About TypeScript\n+Research & design$/),
      salary: "€50,000 – €60,000",
    },
  ]);
});

test("throws when the feed fails, instead of returning no jobs", async () => {
  fakeFetch(new Response("Not found", { status: 404 }));

  await expect(getAshbyJobs("redowl")).rejects.toThrow(
    'Ashby feed "redowl" failed with status 404',
  );
});

test("skips jobs the company has hidden", async () => {
  fakeFetch(Response.json({ jobs: [makeReplyJob({ isListed: false })] }));

  expect(await getAshbyJobs("redowl")).toEqual([]);
});

test.each([
  {
    name: "one office",
    fields: { workplaceType: "OnSite" },
    location: "Vilnius",
  },
  {
    name: "no workplace type",
    fields: { workplaceType: null },
    location: "Vilnius",
  },
  {
    name: "several places",
    fields: {
      secondaryLocations: [{ location: "Kaunas" }, { location: "Riga" }],
      workplaceType: "Hybrid",
    },
    location: "Vilnius | Kaunas | Riga (Hybrid)",
  },
  {
    name: "a remote job",
    fields: { location: "Lithuania", workplaceType: "Remote" },
    location: "Lithuania (Remote)",
  },
])("reads the location of $name", async ({ fields, location }) => {
  fakeFetch(Response.json({ jobs: [makeReplyJob(fields)] }));

  const [job] = await getAshbyJobs("redowl");

  expect(job.location).toBe(location);
});

test.each([
  {
    name: "a monthly salary",
    parts: [
      makeSalary({ interval: "1 MONTH", minValue: 2400, maxValue: 4200 }),
    ],
    salary: "€2,400 – €4,200 per month",
  },
  {
    name: "a salary with a bonus",
    parts: [bonus, makeSalary({})],
    salary: "€50,000 – €60,000",
  },
  { name: "only a bonus", parts: [bonus], salary: null },
  { name: "no pay", parts: [], salary: null },
])("reads the salary from $name", async ({ parts, salary }) => {
  fakeFetch(
    Response.json({
      jobs: [makeReplyJob({ compensation: { summaryComponents: parts } })],
    }),
  );

  const [job] = await getAshbyJobs("redowl");

  expect(job.salary).toBe(salary);
});
