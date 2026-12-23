import { beforeEach, expect, test, vi } from "vitest";
import { getJobId, loadAd, parseJobLink } from "../load-ad";

const { getAshbyJobs, getGreenhouseJob } = vi.hoisted(() => ({
  getAshbyJobs: vi.fn(),
  getGreenhouseJob: vi.fn(),
}));

vi.mock("../ashby", () => ({ getAshbyJobs }));
vi.mock("../greenhouse", () => ({ getGreenhouseJob }));

const greenhouseLink = "https://job-boards.greenhouse.io/bluefox/jobs/123";
const ashbyLink = "https://jobs.ashbyhq.com/redowl/job-1";

beforeEach(() => {
  getAshbyJobs.mockReset();
  getGreenhouseJob.mockReset();
});

test.each([
  greenhouseLink,
  "https://job-boards.eu.greenhouse.io/bluefox/jobs/123",
  "https://boards.greenhouse.io/bluefox/jobs/123",
  ` ${greenhouseLink}?gh_jid=123#app `,
])("recognises the Greenhouse link %s", (link) => {
  expect(parseJobLink(link)).toEqual({
    board: "greenhouse",
    boardId: "bluefox",
    jobId: "123",
  });
});

test.each([ashbyLink, `${ashbyLink}/application?utm_source=x`])(
  "recognises the Ashby link %s",
  (link) => {
    expect(parseJobLink(link)).toEqual({
      board: "ashby",
      boardId: "redowl",
      jobId: "job-1",
    });
  },
);

test.each([
  { name: "another site", link: "https://example.com/bluefox/jobs/123" },
  {
    name: "a site with a similar name",
    link: "https://job-boards.greenhouse.io.example.com/bluefox/jobs/123",
  },
  {
    name: "a Greenhouse company page",
    link: "https://job-boards.greenhouse.io/bluefox",
  },
  { name: "an Ashby company page", link: "https://jobs.ashbyhq.com/redowl" },
  { name: "text that isn't a link", link: "Frontend Engineer" },
])("asks for the text for $name", async ({ link }) => {
  expect(await loadAd(link)).toBeNull();
  expect(getGreenhouseJob).not.toHaveBeenCalled();
  expect(getAshbyJobs).not.toHaveBeenCalled();
});

test.each([
  { link: greenhouseLink, id: "123" },
  { link: ashbyLink, id: "job-1" },
  { link: "https://example.com/apply/?gh_jid=123#application-form", id: "123" },
  { link: "https://example.com/apply/?gh_jid=abc", id: null },
  { link: "https://example.com/apply/123", id: null },
])("finds the job id $id in $link", ({ link, id }) => {
  expect(getJobId(link)).toBe(id);
});

test("loads a Greenhouse ad", async () => {
  const job = { id: "123" };
  getGreenhouseJob.mockResolvedValue(job);

  expect(await loadAd(greenhouseLink)).toBe(job);
  expect(getGreenhouseJob).toHaveBeenCalledExactlyOnceWith("bluefox", "123");
});

test("picks the right ad out of the Ashby list", async () => {
  const job = { id: "job-1" };
  getAshbyJobs.mockResolvedValue([{ id: "job-2" }, job]);

  expect(await loadAd(ashbyLink)).toBe(job);
  expect(getAshbyJobs).toHaveBeenCalledExactlyOnceWith("redowl");
});

test("asks for the text when the Ashby ad isn't in the list", async () => {
  getAshbyJobs.mockResolvedValue([{ id: "job-2" }]);

  expect(await loadAd(ashbyLink)).toBeNull();
});

test("asks for the text when the ad can't be loaded", async () => {
  const logError = vi.spyOn(console, "error").mockImplementation(() => {});
  getGreenhouseJob.mockRejectedValue(new Error("status 404"));

  expect(await loadAd(greenhouseLink)).toBeNull();
  expect(logError).toHaveBeenCalledOnce();
  logError.mockRestore();
});
