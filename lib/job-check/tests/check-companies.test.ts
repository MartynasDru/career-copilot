import { beforeEach, expect, test, vi } from "vitest";
import { checkCompanies } from "../check-companies";

const { addCloseMisses, getCompanies, getPastGrades, fetchNewJobs, checkJobs } =
  vi.hoisted(() => ({
    addCloseMisses: vi.fn(),
    getCompanies: vi.fn(),
    getPastGrades: vi.fn(),
    fetchNewJobs: vi.fn(),
    checkJobs: vi.fn(),
  }));

vi.mock("../../database/companies", () => ({ getCompanies }));
vi.mock("../../database/past-grades", () => ({ getPastGrades }));
vi.mock("../add-close-misses", () => ({ addCloseMisses }));
vi.mock("../../fetch-jobs/fetch-new-jobs", () => ({ fetchNewJobs }));
vi.mock("../check-jobs", () => ({ checkJobs }));

const bluefox = { name: "Bluefox", board: "greenhouse", boardId: "bluefox" };
const pastGrades = [{ title: "Accountant", relevant: false }];
const redowl = { name: "Redowl", board: "ashby", boardId: "redowl" };

beforeEach(() => {
  vi.spyOn(console, "log").mockImplementation(() => {});
  vi.spyOn(console, "error").mockImplementation(() => {});
  addCloseMisses.mockReset().mockResolvedValue(0);
  getCompanies.mockReset().mockResolvedValue([bluefox, redowl]);
  getPastGrades.mockReset().mockResolvedValue(pastGrades);
  fetchNewJobs
    .mockReset()
    .mockResolvedValue({ alreadySaved: 0, saved: 1, failed: 0 });
  checkJobs.mockReset().mockResolvedValue({ checked: 1, failed: 0, left: 0 });
});

test("fetches and checks every company, with the limit and past grades for each", async () => {
  await checkCompanies({ userId: 1, limit: 20 });

  expect(getPastGrades).toHaveBeenCalledExactlyOnceWith(1);
  expect(fetchNewJobs.mock.calls).toEqual([[bluefox], [redowl]]);
  expect(checkJobs.mock.calls).toEqual([
    [{ userId: 1, company: "Bluefox", limit: 20, pastGrades }],
    [{ userId: 1, company: "Redowl", limit: 20, pastGrades }],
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

test("adds close misses once, after every company is checked", async () => {
  await checkCompanies({ userId: 1 });

  expect(addCloseMisses).toHaveBeenCalledExactlyOnceWith(1);
  expect(addCloseMisses.mock.invocationCallOrder[0]).toBeGreaterThan(
    checkJobs.mock.invocationCallOrder[1],
  );
});
