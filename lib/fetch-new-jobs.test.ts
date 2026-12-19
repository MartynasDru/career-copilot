import { beforeEach, expect, test, vi } from "vitest";
import { fetchNewJobs } from "./fetch-new-jobs";

const { getAd, getJobs, getSavedIds, saveJob } = vi.hoisted(() => ({
  getAd: vi.fn(),
  getJobs: vi.fn(),
  getSavedIds: vi.fn(),
  saveJob: vi.fn(),
}));

vi.mock("./greenhouse", () => ({ getAd, getJobs }));
vi.mock("./saved-jobs", () => ({ getSavedIds, saveJob }));

const bluefox = { boardId: "bluefox", company: "Bluefox" };

function makeJob(id: number) {
  return {
    id,
    title: `Job ${id}`,
    location: "Remote",
    url: `https://example.com/${id}`,
  };
}

/** The ids of the jobs whose full ads were downloaded. */
function downloadedIds() {
  return getAd.mock.calls.map(([, id]) => id);
}

beforeEach(() => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  getJobs.mockReset().mockResolvedValue([1, 2, 3].map(makeJob));
  getAd.mockReset().mockResolvedValue({ text: "Bluefox ad", salary: "$100" });
  getSavedIds.mockReset().mockResolvedValue(new Set());
  saveJob.mockReset();
});

test("a saved job isn't downloaded again", async () => {
  getSavedIds.mockResolvedValue(new Set(["1", "3"]));

  const result = await fetchNewJobs(bluefox);

  expect(downloadedIds()).toEqual([2]);
  expect(result).toEqual({ alreadySaved: 2, saved: 1, failed: 0 });
});

test("saves a new job with its full ad", async () => {
  getJobs.mockResolvedValue([makeJob(1)]);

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

test("a job whose ad fails to load isn't saved and doesn't stop the others", async () => {
  getAd.mockImplementation(async (_boardId, id: number) => {
    if (id === 2) throw new Error("ad not found");
    return { text: "Bluefox ad", salary: null };
  });

  const result = await fetchNewJobs(bluefox);

  expect(saveJob.mock.calls.map(([job]) => job.externalId)).toEqual(["1", "3"]);
  expect(result).toEqual({ alreadySaved: 0, saved: 2, failed: 1 });
});
