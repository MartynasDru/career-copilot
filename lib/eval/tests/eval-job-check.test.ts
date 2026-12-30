import { beforeEach, expect, test, vi } from "vitest";
import { evalJobCheck } from "../eval-job-check";

const { getEvalJobs, getFilledProfile, getPastGrades, askClaudeAboutJob } =
  vi.hoisted(() => ({
    getEvalJobs: vi.fn(),
    getFilledProfile: vi.fn(),
    getPastGrades: vi.fn(),
    askClaudeAboutJob: vi.fn(),
  }));

// Replaces the database and Claude, so tests are free and need no key.
vi.mock("../../database/eval-jobs", () => ({ getEvalJobs }));
vi.mock("../../database/past-grades", () => ({ getPastGrades }));
vi.mock("../../job-check/profile", () => ({ getFilledProfile }));
vi.mock("../../job-check/ask-claude", () => ({ askClaudeAboutJob }));

const profile = { cv: "Engineer", preferences: "Remote" };

const job1 = {
  id: 1,
  title: "Frontend Engineer",
  company: "Bluefox",
  location: "Vilnius",
  adText: "First ad",
  relevant: true,
};
const job2 = {
  ...job1,
  id: 2,
  title: "Accountant",
  adText: "Second ad",
  relevant: false,
};

const grade1 = {
  title: "Frontend Engineer",
  company: "Bluefox",
  relevant: true,
};
const grade2 = {
  title: "Accountant",
  company: "Bluefox",
  relevant: false,
};
const userAddedJob = {
  title: "Web Developer",
  company: "Redowl",
  relevant: true,
};

/** The past grades sent with each call about this ad. */
function getSentGrades(adText: string) {
  return askClaudeAboutJob.mock.calls
    .filter((call) => call[0] === adText)
    .map((call) => call[3]);
}

beforeEach(() => {
  getEvalJobs.mockReset().mockResolvedValue([job1, job2]);
  getFilledProfile.mockReset().mockResolvedValue(profile);
  getPastGrades.mockReset().mockResolvedValue([grade1, grade2, userAddedJob]);
  askClaudeAboutJob
    .mockReset()
    .mockResolvedValue({ relevant: true, reason: "Fits" });
});

test("asks about each job without grades, then with all grades but its own", async () => {
  await evalJobCheck(7);

  expect(getEvalJobs).toHaveBeenCalledExactlyOnceWith(7);
  expect(getPastGrades).toHaveBeenCalledExactlyOnceWith(7);
  expect(getSentGrades("First ad")).toEqual([[], [grade2, userAddedJob]]);
  expect(getSentGrades("Second ad")).toEqual([[], [grade1, userAddedJob]]);
});

test("sends the user's saved profile with every call", async () => {
  await evalJobCheck(7);

  expect(getFilledProfile).toHaveBeenCalledExactlyOnceWith(7);
  expect(askClaudeAboutJob.mock.calls.map((call) => call[4])).toEqual(
    Array(4).fill(profile),
  );
});

test("hides the grades of the same job posted for other cities", async () => {
  const copy = { ...grade1, reason: "Too far" };
  const sameTitleElsewhere = { ...grade1, company: "Redowl" };
  getEvalJobs.mockResolvedValue([job1]);
  getPastGrades.mockResolvedValue([grade1, copy, sameTitleElsewhere, grade2]);

  await evalJobCheck(7);

  expect(getSentGrades("First ad")).toEqual([[], [sameTitleElsewhere, grade2]]);
});

test("uses user-added jobs only as examples and never tests them", async () => {
  await evalJobCheck(7);

  // Two calls for each of the two feed jobs, and none for the user-added one.
  expect(askClaudeAboutJob).toHaveBeenCalledTimes(4);
  for (const call of askClaudeAboutJob.mock.calls) {
    expect(call[1]).not.toBe("Web Developer");
  }
});

test("keeps the verdict of each run apart, next to the user's grade", async () => {
  getEvalJobs.mockResolvedValue([job1]);
  askClaudeAboutJob.mockImplementation(
    async (_ad, _title, _location, grades) =>
      grades.length === 0
        ? { relevant: false, reason: "Wrong level" }
        : { relevant: true, reason: "Fits" },
  );

  const job = { title: "Frontend Engineer", company: "Bluefox", myGrade: true };

  expect(await evalJobCheck(7)).toEqual({
    failed: 0,
    results: {
      withoutGrades: [{ ...job, claudeVerdict: false, reason: "Wrong level" }],
      withGrades: [{ ...job, claudeVerdict: true, reason: "Fits" }],
    },
  });
});

test("leaves a job out of both runs if one of its calls fails", async () => {
  // runInBatches prints the error, which would clutter the test output.
  const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
  askClaudeAboutJob.mockImplementation(async (adText, _title, _loc, grades) => {
    // Only the second call fails, so the first one has already succeeded.
    if (adText === "First ad" && grades.length > 0)
      throw new Error("Overloaded");
    return { relevant: true, reason: "Fits" };
  });

  const { failed, results } = await evalJobCheck(7);
  consoleError.mockRestore();

  expect(failed).toBe(1);
  // Only the second job is left, the one graded not relevant.
  expect(results.withoutGrades.map((result) => result.myGrade)).toEqual([
    false,
  ]);
  expect(results.withGrades.map((result) => result.myGrade)).toEqual([false]);
});

test("doesn't call Claude when nothing is graded", async () => {
  getEvalJobs.mockResolvedValue([]);

  expect(await evalJobCheck(7)).toEqual({
    failed: 0,
    results: { withoutGrades: [], withGrades: [] },
  });
  expect(askClaudeAboutJob).not.toHaveBeenCalled();
});
