import { beforeEach, expect, test, vi } from "vitest";
import { getInboxJobs, getUngradedVerdicts } from "../inbox";
import { getGradedJobs } from "../grades";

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

test.each([
  { name: "the inbox", getJobs: getInboxJobs },
  { name: "the search for close misses", getJobs: getUngradedVerdicts },
])("leaves jobs of unselected companies out of $name", async ({ getJobs }) => {
  await getJobs(7);

  const [query] = runQuery.mock.calls[0];
  expect(query).toContain("not exists");
  expect(query).toContain('"companies"."name" = "jobs"."company"');
  expect(query).toContain('<> all("users"."selected_company_ids")');
});

test("keeps graded jobs of unselected companies", async () => {
  await getGradedJobs(7);

  expect(runQuery.mock.calls[0][0]).not.toContain("selected_company_ids");
});
