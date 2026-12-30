import { beforeEach, expect, test, vi } from "vitest";
import {
  addAd,
  addFeedJob,
  removeUserAddedJob,
  readAdLink,
  readAdText,
} from "../actions";

const mocks = vi.hoisted(() => ({
  deleteUserAddedJob: vi.fn(),
  saveJobFromLink: vi.fn(),
  findFeedJob: vi.fn(),
  gradeFeedJobFromLink: vi.fn(),
  loadAd: vi.fn(),
  readAd: vi.fn(),
  refresh: vi.fn(),
  saveUserAddedJob: vi.fn(),
  saveGrade: vi.fn(),
}));

vi.mock("next/cache", () => ({ refresh: mocks.refresh }));
vi.mock("../../lib/database/user-added-jobs", () => ({
  deleteUserAddedJob: mocks.deleteUserAddedJob,
  saveUserAddedJob: mocks.saveUserAddedJob,
}));
vi.mock("../../lib/database/grades", () => ({
  deleteGradedJob: vi.fn(),
  gradeFeedJobFromLink: mocks.gradeFeedJobFromLink,
  saveGrade: mocks.saveGrade,
}));
vi.mock("../../lib/database/jobs", () => ({
  findFeedJob: mocks.findFeedJob,
}));
vi.mock("../../lib/auth/current-user", () => ({
  requireUserId: async () => 1,
}));
vi.mock("../../lib/job-boards/load-ad", async (importActual) => ({
  ...(await importActual<object>()), // keeps the real getJobId
  loadAd: mocks.loadAd,
}));
vi.mock("../../lib/fetch-jobs/save-job-from-link", () => ({
  saveJobFromLink: mocks.saveJobFromLink,
}));
vi.mock("../../lib/read-ad/read-ad", () => ({ readAd: mocks.readAd }));

const url = "https://example.com/bluefox/1";
const newAd = {
  url,
  adText: "Bluefox needs React.",
  title: "Frontend Engineer",
  company: "Bluefox",
  skills: ["React"],
  reason: "",
};

beforeEach(() => {
  vi.resetAllMocks();
  mocks.saveJobFromLink.mockResolvedValue(null);
  mocks.findFeedJob.mockResolvedValue(null);
  mocks.loadAd.mockResolvedValue(null);
});

test("reads the ad behind a link", async () => {
  mocks.loadAd.mockResolvedValue({
    url,
    title: "Frontend Engineer",
    adText: "Bluefox needs React.",
  });
  mocks.readAd.mockResolvedValue({
    title: "Another title",
    company: "Bluefox",
    skills: ["React"],
  });

  expect(await readAdLink(` ${url}?utm_source=x `)).toEqual({
    status: "read",
    ad: {
      url,
      adText: "Bluefox needs React.",
      title: "Frontend Engineer", // the board's own title, not Claude's
      company: "Bluefox",
      skills: ["React"],
    },
  });
});

test("asks for the text when the ad can't be loaded", async () => {
  expect(await readAdLink(url)).toEqual({ status: "needs text" });
  expect(mocks.readAd).not.toHaveBeenCalled();
});

test.each([
  {
    name: "a job board link",
    link: "https://job-boards.greenhouse.io/bluefox/jobs/123?utm_source=x",
    id: "123",
  },
  {
    name: "a link on the company's own site",
    link: "https://example.com/apply/?gh_jid=123#application-form",
    id: "123",
  },
  { name: "a link without an id", link: url, id: null },
])("finds the feed job behind $name, without Claude", async ({ link, id }) => {
  const job = { id: 5, title: "Frontend Engineer", company: "Bluefox" };
  mocks.findFeedJob.mockResolvedValue(job);

  expect(await readAdLink(link)).toEqual({ status: "in feed", job });
  expect(mocks.findFeedJob).toHaveBeenCalledExactlyOnceWith(link, id);
  expect(mocks.loadAd).not.toHaveBeenCalled();
  expect(mocks.readAd).not.toHaveBeenCalled();
});

test("uses a new job from a listed company's feed, without Claude", async () => {
  const job = { id: 6, title: "Frontend Engineer", company: "Bluefox" };
  mocks.saveJobFromLink.mockResolvedValue(job);

  expect(await readAdLink(url)).toEqual({ status: "in feed", job });
  expect(mocks.loadAd).not.toHaveBeenCalled();
  expect(mocks.readAd).not.toHaveBeenCalled();
});

// Grades are what the 20 graded jobs are counted from.
test("saves a user-added job without a grade, so it doesn't count towards the 20", async () => {
  await addAd(newAd);

  expect(mocks.saveUserAddedJob).toHaveBeenCalledExactlyOnceWith(1, {
    ...newAd,
    reason: null,
  });
  expect(mocks.saveGrade).not.toHaveBeenCalled();
  expect(mocks.gradeFeedJobFromLink).not.toHaveBeenCalled();
  expect(mocks.refresh).toHaveBeenCalledOnce();
});

test("grades a feed job instead of saving a copy", async () => {
  await addFeedJob(5, " Good team ");

  expect(mocks.gradeFeedJobFromLink).toHaveBeenCalledExactlyOnceWith(
    1,
    5,
    "Good team",
  );
  expect(mocks.saveUserAddedJob).not.toHaveBeenCalled();
  expect(mocks.refresh).toHaveBeenCalledOnce();
});

test("deletes a user-added job from the user's own list", async () => {
  await removeUserAddedJob(5);

  expect(mocks.deleteUserAddedJob).toHaveBeenCalledExactlyOnceWith(1, 5);
  expect(mocks.refresh).toHaveBeenCalledOnce();
});

test.each([
  { name: "a dangerous link", wrong: { url: "javascript:alert(1)" } },
  { name: "text that isn't a link", wrong: { url: "bluefox" } },
  { name: "an empty company", wrong: { company: " " } },
  { name: "an empty title", wrong: { title: "" } },
])("refuses to save $name", async ({ wrong }) => {
  await expect(addAd({ ...newAd, ...wrong })).rejects.toThrow();
  expect(mocks.saveUserAddedJob).not.toHaveBeenCalled();
});

test("doesn't send empty text to Claude", async () => {
  await expect(readAdText("  ")).rejects.toThrow();
  expect(mocks.readAd).not.toHaveBeenCalled();
});
