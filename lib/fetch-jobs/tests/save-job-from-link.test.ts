import { beforeEach, expect, test, vi } from "vitest";
import { saveJobFromLink } from "../save-job-from-link";

const mocks = vi.hoisted(() => ({
  findFeedJob: vi.fn(),
  getCompanies: vi.fn(),
  loadJob: vi.fn(),
  saveJob: vi.fn(),
}));

vi.mock("../../database/companies", () => ({
  getCompanies: mocks.getCompanies,
}));
vi.mock("../../database/jobs", () => ({
  findFeedJob: mocks.findFeedJob,
  saveJob: mocks.saveJob,
}));
vi.mock("../../job-boards/load-ad", async (importActual) => ({
  ...(await importActual<object>()), // keeps the real link reading
  loadJob: mocks.loadJob,
}));

const details = {
  title: "Frontend Engineer",
  location: "Vilnius",
  url: "https://example.com/apply/?gh_jid=123",
  adText: "Bluefox ad",
  salary: null,
};
const savedJob = { id: 5, title: "Frontend Engineer", company: "Bluefox" };
const ownSiteLink = `${details.url}#application-form`;

beforeEach(() => {
  vi.resetAllMocks();
  mocks.getCompanies.mockResolvedValue([
    { name: "Redowl", board: "ashby", boardId: "redowl" },
    { name: "Greenhat", board: "greenhouse", boardId: "greenhat" },
    { name: "Bluefox", board: "greenhouse", boardId: "bluefox" },
  ]);
  mocks.findFeedJob.mockResolvedValue(savedJob);
  mocks.loadJob.mockResolvedValue(null);
});

test("finds the company behind a link on its own site and saves the job", async () => {
  mocks.loadJob.mockImplementation(async ({ boardId }) =>
    boardId === "bluefox" ? { id: "123", ...details } : null,
  );

  expect(await saveJobFromLink(ownSiteLink)).toBe(savedJob);
  expect(mocks.saveJob).toHaveBeenCalledExactlyOnceWith({
    company: "Bluefox",
    externalId: "123",
    ...details,
  });
});

test("asks only the board named in a job board link", async () => {
  mocks.loadJob.mockResolvedValue({ id: "job-1", ...details });

  await saveJobFromLink("https://jobs.ashbyhq.com/RedOwl/job-1");

  expect(mocks.loadJob).toHaveBeenCalledExactlyOnceWith({
    board: "ashby",
    boardId: "redowl",
    jobId: "job-1",
  });
});

test.each([
  { name: "a job none of our companies has", link: ownSiteLink },
  {
    name: "a company that isn't in the table",
    link: "https://job-boards.greenhouse.io/other/jobs/123",
  },
  { name: "a link without a job id", link: "https://example.com/jobs" },
])("saves nothing for $name", async ({ link }) => {
  expect(await saveJobFromLink(link)).toBeNull();
  expect(mocks.saveJob).not.toHaveBeenCalled();
});
