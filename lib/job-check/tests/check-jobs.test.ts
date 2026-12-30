import { beforeEach, expect, test, vi } from "vitest";
import { checkJobs } from "../check-jobs";

const { askClaudeAboutJob, getJobsToCheck, saveClaudeVerdict } = vi.hoisted(
  () => ({
    askClaudeAboutJob: vi.fn(),
    getJobsToCheck: vi.fn(),
    saveClaudeVerdict: vi.fn(),
  }),
);

vi.mock("../ask-claude", () => ({ askClaudeAboutJob }));
vi.mock("../../database/jobs", () => ({ getJobsToCheck, saveClaudeVerdict }));

const pastGrades = [
  {
    title: "Accountant",
    company: "Redowl",
    skills: ["Excel"],
    relevant: false,
    reason: null,
  },
];
const profile = { cv: "Engineer", preferences: "Remote" };
const options = { userId: 1, company: "Bluefox", pastGrades, profile };
const verdict = { relevant: true };

// A small fake database: the saved jobs, and "user-job" for each saved verdict.
let savedJobs: ReturnType<typeof makeJob>[];
let checkedJobs: Set<string>;

function makeJob(id: number) {
  return { id, title: `Job ${id}`, location: "Remote", adText: `Ad ${id}` };
}

/** The titles of the jobs that were sent to Claude. */
function sentToClaude() {
  return askClaudeAboutJob.mock.calls.map(([, title]) => title);
}

beforeEach(() => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  savedJobs = [1, 2, 3].map(makeJob);
  checkedJobs = new Set();
  askClaudeAboutJob.mockReset().mockResolvedValue(verdict);
  getJobsToCheck
    .mockReset()
    .mockImplementation(
      async (userId: number, _company: string, recheck: string) =>
        savedJobs.filter(
          (job) => recheck === "all" || !checkedJobs.has(`${userId}-${job.id}`),
        ),
    );
  saveClaudeVerdict
    .mockReset()
    .mockImplementation(async (userId: number, jobId: number) => {
      checkedJobs.add(`${userId}-${jobId}`);
    });
});

test("a checked job isn't sent to Claude again", async () => {
  await checkJobs(options);
  askClaudeAboutJob.mockClear();
  savedJobs.push(makeJob(4));

  const result = await checkJobs(options);

  expect(sentToClaude()).toEqual(["Job 4"]);
  expect(result).toEqual({ checked: 1, failed: 0, left: 0 });
});

test("a recheck sends checked jobs again and saves the new verdicts", async () => {
  await checkJobs(options);
  askClaudeAboutJob.mockClear();
  saveClaudeVerdict.mockClear();

  const result = await checkJobs({ ...options, recheck: "all", limit: 2 });

  expect(getJobsToCheck).toHaveBeenLastCalledWith(1, "Bluefox", "all");
  expect(sentToClaude()).toEqual(["Job 1", "Job 2"]);
  expect(saveClaudeVerdict).toHaveBeenCalledTimes(2);
  expect(result).toEqual({ checked: 2, failed: 0, left: 1 });
});

test("a job checked for one user is still checked for another", async () => {
  await checkJobs(options);
  askClaudeAboutJob.mockClear();

  await checkJobs({ ...options, userId: 2 });

  expect(sentToClaude()).toEqual(["Job 1", "Job 2", "Job 3"]);
});

test("sends the saved ad, the past grades and the profile to Claude and saves the verdict for the user", async () => {
  savedJobs = [makeJob(1)];

  await checkJobs(options);

  expect(askClaudeAboutJob).toHaveBeenCalledExactlyOnceWith(
    "Ad 1",
    "Job 1",
    "Remote",
    pastGrades,
    profile,
  );
  expect(saveClaudeVerdict).toHaveBeenCalledExactlyOnceWith(1, 1, verdict);
});

test("the limit counts only jobs sent to Claude", async () => {
  checkedJobs.add("1-1");

  const result = await checkJobs({ ...options, limit: 1 });

  expect(sentToClaude()).toEqual(["Job 2"]);
  expect(result).toEqual({ checked: 1, failed: 0, left: 1 });
});

test("checks every job when there are more than fit in one batch", async () => {
  savedJobs = Array.from({ length: 25 }, (_, i) => makeJob(i));

  const result = await checkJobs(options);

  expect(askClaudeAboutJob).toHaveBeenCalledTimes(25);
  expect(result.checked).toBe(25);
});

test("a failed job gets no verdict and doesn't stop the others", async () => {
  askClaudeAboutJob.mockImplementation(async (_text, title: string) => {
    if (title === "Job 2") throw new Error("broken reply");
    return verdict;
  });

  const result = await checkJobs(options);

  expect(saveClaudeVerdict.mock.calls.map(([, jobId]) => jobId)).toEqual([
    1, 3,
  ]);
  expect(result).toEqual({ checked: 2, failed: 1, left: 0 });
});
