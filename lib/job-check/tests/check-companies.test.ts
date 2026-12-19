import { beforeEach, expect, test, vi } from "vitest";
import { checkCompanies } from "../check-companies";

const { getCompanies, fetchNewJobs, checkJobs } = vi.hoisted(() => ({
  getCompanies: vi.fn(),
  fetchNewJobs: vi.fn(),
  checkJobs: vi.fn(),
}));

vi.mock("../../database/companies", () => ({ getCompanies }));
vi.mock("../fetch-new-jobs", () => ({ fetchNewJobs }));
vi.mock("../check-jobs", () => ({ checkJobs }));

const bluefox = { name: "Bluefox", board: "greenhouse", boardId: "bluefox" };
const redowl = { name: "Redowl", board: "ashby", boardId: "redowl" };

beforeEach(() => {
  vi.spyOn(console, "log").mockImplementation(() => {});
  vi.spyOn(console, "error").mockImplementation(() => {});
  getCompanies.mockReset().mockResolvedValue([bluefox, redowl]);
  fetchNewJobs
    .mockReset()
    .mockResolvedValue({ alreadySaved: 0, saved: 1, failed: 0 });
  checkJobs.mockReset().mockResolvedValue({ checked: 1, failed: 0, left: 0 });
});

test("fetches and checks every company, with the limit for each", async () => {
  await checkCompanies({ userId: 1, limit: 20 });

  expect(fetchNewJobs.mock.calls).toEqual([[bluefox], [redowl]]);
  expect(checkJobs.mock.calls).toEqual([
    [{ userId: 1, company: "Bluefox", limit: 20 }],
    [{ userId: 1, company: "Redowl", limit: 20 }],
  ]);
});

test("a broken feed doesn't stop the check", async () => {
  fetchNewJobs.mockRejectedValueOnce(new Error("feed failed"));

  await checkCompanies({ userId: 1 });

  expect(fetchNewJobs).toHaveBeenCalledWith(redowl);
  // Bluefox's earlier jobs are still checked.
  expect(checkJobs.mock.calls.map(([options]) => options.company)).toEqual([
    "Bluefox",
    "Redowl",
  ]);
});

test("says what to do when there are no companies", async () => {
  getCompanies.mockResolvedValue([]);

  await expect(checkCompanies({ userId: 1 })).rejects.toThrow(
    "Run `npm run companies` first",
  );
});
