import { beforeEach, expect, test, vi } from "vitest";
import { getPastGrades } from "../past-grades";

const { runQuery } = vi.hoisted(() => ({ runQuery: vi.fn() }));

// Tests never connect to the real database. This one hands each finished SQL
// query to runQuery, which returns made-up rows.
vi.mock("../db", async () => {
  const { drizzle } = await import("drizzle-orm/pg-proxy");
  return { db: drizzle(runQuery) };
});

/** Each row lists its values in the order the query selects them. */
function setRows(rows: { feedJobs?: unknown[][]; addedJobs?: unknown[][] }) {
  runQuery.mockImplementation(async (query: string) => ({
    rows:
      (query.includes('from "user_added_jobs"')
        ? rows.addedJobs
        : rows.feedJobs) ?? [],
  }));
}

beforeEach(() => {
  runQuery.mockReset();
});

test("returns graded feed jobs, then user-added jobs as relevant", async () => {
  setRows({
    feedJobs: [[5, "Accountant", "Bluefox", ["Excel"], false, "Not my field"]],
    addedJobs: [["Frontend Engineer", "Redowl", ["React"], null]],
  });

  expect(await getPastGrades(1)).toEqual([
    {
      jobId: 5,
      title: "Accountant",
      company: "Bluefox",
      skills: ["Excel"],
      relevant: false,
      reason: "Not my field",
    },
    {
      jobId: null,
      title: "Frontend Engineer",
      company: "Redowl",
      skills: ["React"],
      relevant: true,
      reason: null,
    },
  ]);
});

test("a graded job that Claude hasn't checked has no skills", async () => {
  setRows({
    feedJobs: [[5, "Frontend Engineer", "Bluefox", null, true, null]],
  });

  const [job] = await getPastGrades(1);

  expect(job.skills).toEqual([]);
});

test("returns an empty list when nothing is graded", async () => {
  setRows({});

  expect(await getPastGrades(1)).toEqual([]);
});

test("reads only this user's jobs and doesn't leave out deleted ones", async () => {
  setRows({});

  await getPastGrades(7);

  expect(runQuery).toHaveBeenCalledTimes(2);
  for (const [query, params] of runQuery.mock.calls) {
    expect(query).toContain('"user_id" = $1');
    expect(params).toEqual([7]);
    expect(query).not.toContain("deleted_at");
  }
});
