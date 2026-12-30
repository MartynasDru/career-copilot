import { beforeEach, expect, test, vi } from "vitest";
import { fetchNewJobs } from "../fetch-new-jobs";

const {
  getAshbyJobs,
  getGreenhouseJobs,
  getSavedJobIds,
  saveJob,
  updateTakenDownJobs,
} = vi.hoisted(() => ({
  getAshbyJobs: vi.fn(),
  getGreenhouseJobs: vi.fn(),
  getSavedJobIds: vi.fn(),
  saveJob: vi.fn(),
  updateTakenDownJobs: vi.fn(),
}));

vi.mock("../../job-boards/ashby", () => ({ getAshbyJobs }));
vi.mock("../../job-boards/greenhouse", () => ({ getGreenhouseJobs }));
vi.mock("../../database/jobs", () => ({
  getSavedJobIds,
  saveJob,
  updateTakenDownJobs,
}));

const bluefox = {
  name: "Bluefox",
  board: "greenhouse",
  boardId: "bluefox",
} as const;

function makeJob(id: number) {
  return {
    id: String(id),
    title: `Job ${id}`,
    location: "Remote",
    url: `https://example.com/${id}`,
    adText: "Bluefox ad",
    salary: "$100",
  };
}

/** The job board ids of the jobs that were sent to the database. */
function savedNow() {
  return saveJob.mock.calls.map(([job]) => job.externalId);
}

beforeEach(() => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  getAshbyJobs.mockReset().mockResolvedValue([]);
  getGreenhouseJobs.mockReset().mockResolvedValue([1, 2, 3].map(makeJob));
  getSavedJobIds.mockReset().mockResolvedValue(new Set());
  saveJob.mockReset();
  updateTakenDownJobs.mockReset();
});

test("a saved job isn't saved again", async () => {
  getSavedJobIds.mockResolvedValue(new Set(["1", "3"]));

  const result = await fetchNewJobs(bluefox);

  expect(savedNow()).toEqual(["2"]);
  expect(result).toEqual({ alreadySaved: 2, saved: 1, failed: 0 });
});

test("saves a new job with its full ad", async () => {
  getGreenhouseJobs.mockResolvedValue([makeJob(1)]);

  await fetchNewJobs(bluefox);

  expect(saveJob).toHaveBeenCalledExactlyOnceWith({
    company: "Bluefox",
    externalId: "1",
    title: "Job 1",
    location: "Remote",
    url: "https://example.com/1",
    adText: "Bluefox ad",
    salary: "$100",
  });
});

test("reads each company's own job board", async () => {
  await fetchNewJobs(bluefox);

  expect(getGreenhouseJobs).toHaveBeenCalledExactlyOnceWith("bluefox");
  expect(getAshbyJobs).not.toHaveBeenCalled();

  getGreenhouseJobs.mockClear();
  await fetchNewJobs({ name: "Redowl", board: "ashby", boardId: "redowl" });

  expect(getAshbyJobs).toHaveBeenCalledExactlyOnceWith("redowl");
  expect(getGreenhouseJobs).not.toHaveBeenCalled();
});

test("a job that fails to save doesn't stop the others", async () => {
  saveJob.mockImplementation(async (job) => {
    if (job.externalId === "2") throw new Error("database error");
  });

  const result = await fetchNewJobs(bluefox);

  expect(savedNow()).toEqual(["1", "2", "3"]); // all three were tried
  expect(result).toEqual({ alreadySaved: 0, saved: 2, failed: 1 });
});

test("compares saved jobs with all jobs in the feed", async () => {
  getSavedJobIds.mockResolvedValue(new Set(["1", "9"]));

  await fetchNewJobs(bluefox);

  expect(updateTakenDownJobs).toHaveBeenCalledExactlyOnceWith("Bluefox", [
    "1",
    "2",
    "3",
  ]);
});

test("a feed that fails to load doesn't mark jobs as taken down", async () => {
  getGreenhouseJobs.mockRejectedValue(new Error("feed failed"));

  await expect(fetchNewJobs(bluefox)).rejects.toThrow("feed failed");

  expect(updateTakenDownJobs).not.toHaveBeenCalled();
});
