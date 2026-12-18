import { beforeEach, expect, test, vi } from "vitest";
import { checkFirstJobs } from "./check-jobs";

const { getAd, checkJob } = vi.hoisted(() => ({
  getAd: vi.fn(),
  checkJob: vi.fn(),
}));

vi.mock("./greenhouse", () => ({ getAd }));
vi.mock("./skills", () => ({ checkJob }));

function makeJob(id: number, title: string) {
  return { id, title, location: "Remote", url: `https://example.com/${id}` };
}

// The fake Claude picks engineers and can't check broken jobs.
beforeEach(() => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  getAd.mockReset().mockResolvedValue({ text: "Bluefox ad", salary: "$100" });
  checkJob.mockReset().mockImplementation(async (_text, title: string) => {
    if (title === "Broken") throw new Error("broken reply");
    return { relevant: title === "Engineer" };
  });
});

test("puts relevant jobs first and failed ones last, else keeps the order", async () => {
  const result = await checkFirstJobs("bluefox", [
    makeJob(1, "Broken"),
    makeJob(2, "Accountant"),
    makeJob(3, "Engineer"),
    makeJob(4, "Accountant"),
    makeJob(5, "Engineer"),
  ]);

  expect(result.map(({ job }) => job.id)).toEqual([3, 5, 2, 4, 1]);
});

test("a broken reply marks only that job as not checked", async () => {
  const result = await checkFirstJobs("bluefox", [
    makeJob(1, "Broken"),
    makeJob(2, "Engineer"),
  ]);

  expect(result).toEqual([
    {
      job: makeJob(2, "Engineer"),
      check: { relevant: true, salary: "$100" },
    },
    { job: makeJob(1, "Broken"), check: null },
  ]);
});

test("an ad that fails to load marks only that job as not checked", async () => {
  getAd.mockRejectedValueOnce(new Error("404"));

  const result = await checkFirstJobs("bluefox", [
    makeJob(1, "Engineer"),
    makeJob(2, "Engineer"),
  ]);

  expect(result.map(({ job, check }) => [job.id, check !== null])).toEqual([
    [2, true],
    [1, false],
  ]);
});

test("checks only the first 10 jobs", async () => {
  const jobs = Array.from({ length: 12 }, (_, i) => makeJob(i + 1, "Engineer"));

  const result = await checkFirstJobs("bluefox", jobs);

  expect(result.map(({ job }) => job.id)).toEqual([
    1, 2, 3, 4, 5, 6, 7, 8, 9, 10,
  ]);
  expect(checkJob).toHaveBeenCalledTimes(10);
});
