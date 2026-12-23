import { beforeEach, expect, test, vi } from "vitest";
import {
  addAd,
  addFeedJob,
  deleteAd,
  readAdLink,
  readAdText,
} from "../actions";

const mocks = vi.hoisted(() => ({
  deleteAddedAd: vi.fn(),
  findJobByUrl: vi.fn(),
  gradeAddedJob: vi.fn(),
  loadAd: vi.fn(),
  readAd: vi.fn(),
  refresh: vi.fn(),
  saveAddedAd: vi.fn(),
  saveGrade: vi.fn(),
}));

vi.mock("next/cache", () => ({ refresh: mocks.refresh }));
vi.mock("../../lib/database/added-ads", () => ({
  deleteAddedAd: mocks.deleteAddedAd,
  saveAddedAd: mocks.saveAddedAd,
}));
vi.mock("../../lib/database/grades", () => ({
  deleteGradedJob: vi.fn(),
  gradeAddedJob: mocks.gradeAddedJob,
  saveGrade: mocks.saveGrade,
}));
vi.mock("../../lib/database/jobs", () => ({
  findJobByUrl: mocks.findJobByUrl,
}));
vi.mock("../../lib/database/users", () => ({ getOwnerId: async () => 1 }));
vi.mock("../../lib/job-boards/load-ad", () => ({ loadAd: mocks.loadAd }));
vi.mock("../../lib/job-check/read-ad", () => ({ readAd: mocks.readAd }));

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
  mocks.findJobByUrl.mockResolvedValue(null);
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
  { name: "a link that loads", loaded: { url }, link: `${url}?utm_source=x` },
  { name: "a link that doesn't load", loaded: null, link: url },
])("finds the feed job behind $name, without Claude", async (example) => {
  const job = { id: 5, title: "Frontend Engineer", company: "Bluefox" };
  mocks.loadAd.mockResolvedValue(example.loaded);
  mocks.findJobByUrl.mockResolvedValue(job);

  expect(await readAdLink(example.link)).toEqual({ status: "in feed", job });
  expect(mocks.findJobByUrl).toHaveBeenCalledExactlyOnceWith(url);
  expect(mocks.readAd).not.toHaveBeenCalled();
});

// Grades are what the 20 graded jobs are counted from.
test("saves an added ad without a grade, so it doesn't count towards the 20", async () => {
  await addAd(newAd);

  expect(mocks.saveAddedAd).toHaveBeenCalledExactlyOnceWith(1, {
    ...newAd,
    reason: null,
  });
  expect(mocks.saveGrade).not.toHaveBeenCalled();
  expect(mocks.gradeAddedJob).not.toHaveBeenCalled();
  expect(mocks.refresh).toHaveBeenCalledOnce();
});

test("grades a feed job instead of saving a copy", async () => {
  await addFeedJob(5, " Good team ");

  expect(mocks.gradeAddedJob).toHaveBeenCalledExactlyOnceWith(
    1,
    5,
    "Good team",
  );
  expect(mocks.saveAddedAd).not.toHaveBeenCalled();
  expect(mocks.refresh).toHaveBeenCalledOnce();
});

test("deletes an ad from the user's own list", async () => {
  await deleteAd(5);

  expect(mocks.deleteAddedAd).toHaveBeenCalledExactlyOnceWith(1, 5);
  expect(mocks.refresh).toHaveBeenCalledOnce();
});

test.each([
  { name: "a dangerous link", wrong: { url: "javascript:alert(1)" } },
  { name: "text that isn't a link", wrong: { url: "bluefox" } },
  { name: "an empty company", wrong: { company: " " } },
  { name: "an empty title", wrong: { title: "" } },
])("refuses to save $name", async ({ wrong }) => {
  await expect(addAd({ ...newAd, ...wrong })).rejects.toThrow();
  expect(mocks.saveAddedAd).not.toHaveBeenCalled();
});

test("doesn't send empty text to Claude", async () => {
  await expect(readAdText("  ")).rejects.toThrow();
  expect(mocks.readAd).not.toHaveBeenCalled();
});
