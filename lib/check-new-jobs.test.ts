import { beforeEach, expect, test, vi } from "vitest";
import { checkNewJobs } from "./check-new-jobs";

const { getAd, getJobs, checkJob, getCheckedIds, saveJob, saveAnswer } =
  vi.hoisted(() => ({
    getAd: vi.fn(),
    getJobs: vi.fn(),
    checkJob: vi.fn(),
    getCheckedIds: vi.fn(),
    saveJob: vi.fn(),
    saveAnswer: vi.fn(),
  }));

vi.mock("./greenhouse", () => ({ getAd, getJobs }));
vi.mock("./skills", () => ({ checkJob }));
vi.mock("./saved-jobs", () => ({
  getOwnerId: async () => 1,
  getCheckedIds,
  saveJob,
  saveAnswer,
}));

const bluefox = { boardId: "bluefox", company: "Bluefox" };
const answer = { relevant: true };

function makeJob(id: number) {
  return {
    id,
    title: `Job ${id}`,
    location: "Remote",
    url: `https://example.com/${id}`,
  };
}

/** The titles of the jobs that were sent to Claude. */
function sentToClaude() {
  return checkJob.mock.calls.map(([, title]) => title);
}

beforeEach(() => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  getJobs.mockReset().mockResolvedValue([1, 2, 3].map(makeJob));
  getAd.mockReset().mockResolvedValue({ text: "Bluefox ad", salary: "$100" });
  checkJob.mockReset().mockResolvedValue(answer);
  getCheckedIds.mockReset().mockResolvedValue(new Set());
  // The fake database gives job 1 the id 101, job 2 the id 102 and so on.
  saveJob
    .mockReset()
    .mockImplementation(async (job) => 100 + Number(job.externalId));
  saveAnswer.mockReset();
});

test("an already checked job isn't sent to Claude again", async () => {
  getCheckedIds.mockResolvedValue(new Set(["1", "3"]));

  const result = await checkNewJobs(bluefox);

  expect(sentToClaude()).toEqual(["Job 2"]);
  expect(result).toEqual({ alreadyChecked: 2, checked: 1, failed: 0, left: 0 });
});

test("saves the job with its full ad and the answer for the owner", async () => {
  getJobs.mockResolvedValue([makeJob(1)]);

  await checkNewJobs(bluefox);

  expect(saveJob).toHaveBeenCalledExactlyOnceWith({
    company: "Bluefox",
    externalId: "1",
    title: "Job 1",
    location: "Remote",
    url: "https://example.com/1",
    adText: "Bluefox ad",
    salary: "$100",
  });
  expect(saveAnswer).toHaveBeenCalledExactlyOnceWith(1, 101, answer);
});

test("the limit counts only new jobs", async () => {
  getCheckedIds.mockResolvedValue(new Set(["1"]));

  const result = await checkNewJobs({ ...bluefox, limit: 1 });

  expect(sentToClaude()).toEqual(["Job 2"]);
  expect(result).toEqual({ alreadyChecked: 1, checked: 1, failed: 0, left: 1 });
});

test("checks every new job when there are more than fit in one batch", async () => {
  getJobs.mockResolvedValue(Array.from({ length: 25 }, (_, i) => makeJob(i)));

  const result = await checkNewJobs(bluefox);

  expect(checkJob).toHaveBeenCalledTimes(25);
  expect(result.checked).toBe(25);
});

test("a failed job gets no answer and doesn't stop the others", async () => {
  checkJob.mockImplementation(async (_text, title: string) => {
    if (title === "Job 2") throw new Error("broken reply");
    return answer;
  });

  const result = await checkNewJobs(bluefox);

  expect(saveAnswer.mock.calls.map(([, jobId]) => jobId)).toEqual([101, 103]);
  expect(result).toEqual({ alreadyChecked: 0, checked: 2, failed: 1, left: 0 });
});
