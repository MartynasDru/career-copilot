import { beforeEach, expect, test, vi } from "vitest";
import { getEvalJobs } from "../eval-jobs";

const { runQuery } = vi.hoisted(() => ({ runQuery: vi.fn() }));

// Tests never connect to the real database. This one hands each finished SQL
// query to runQuery, which returns made-up rows.
vi.mock("../db", async () => {
  const { drizzle } = await import("drizzle-orm/pg-proxy");
  return { db: drizzle(runQuery) };
});

beforeEach(() => {
  runQuery.mockReset().mockResolvedValue({ rows: [] });
});

test("returns each graded job with its ad text and the user's grade", async () => {
  runQuery.mockResolvedValue({
    // The values are in the order the query selects them.
    rows: [
      [5, "Accountant", "Bluefox", "Vilnius", "Bluefox is hiring.", false],
    ],
  });

  expect(await getEvalJobs(1)).toEqual([
    {
      id: 5,
      title: "Accountant",
      company: "Bluefox",
      location: "Vilnius",
      adText: "Bluefox is hiring.",
      relevant: false,
    },
  ]);
});

test("returns an empty list when nothing is graded", async () => {
  expect(await getEvalJobs(1)).toEqual([]);
});

test("reads only this user's feed jobs and doesn't leave out deleted or taken down ones", async () => {
  await getEvalJobs(7);

  expect(runQuery).toHaveBeenCalledOnce();
  const [query, params] = runQuery.mock.calls[0];
  expect(query).toContain('"user_id" = $1');
  expect(params).toEqual([7]);
  expect(query).not.toContain("user_added_jobs");
  expect(query).not.toContain("deleted_at");
  expect(query).not.toContain("taken_down_at");
});
