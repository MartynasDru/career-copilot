import { beforeEach, expect, test, vi } from "vitest";
import { getJobsToCheck, saveClaudeVerdict } from "../jobs";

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

function makeVerdict(relevant: boolean) {
  return {
    skills: ["React"],
    matchingSkills: ["React"],
    failedCriteria: relevant ? [] : ["location" as const],
    reason: "A short reason.",
    relevant,
    neutralSummary: "A front end job.",
  };
}

test.each([
  { name: "puts a job Claude picked in the inbox", relevant: true },
  { name: "keeps a job Claude rejected out of the inbox", relevant: false },
])("$name", async ({ relevant }) => {
  await saveClaudeVerdict(1, 2, makeVerdict(relevant));

  const [query, params] = runQuery.mock.calls[0];
  // The column names and the new row's values are in the same order.
  const columns = query.match(/\(([^)]*)\) values/)[1].split(", ");
  const values = query.match(/values \(([^)]*)\)/)[1].split(", ");
  const placeholder = values[columns.indexOf('"in_inbox"')];
  expect(params[Number(placeholder.slice(1)) - 1]).toBe(relevant);
});

test("a new verdict replaces the old one, but a job in the inbox stays there", async () => {
  await saveClaudeVerdict(1, 2, makeVerdict(false));

  const [, update] = runQuery.mock.calls[0][0].split("do update set");
  expect(update).toContain('"relevant" =');
  expect(update).toContain('"failed_criteria" =');
  expect(update).toContain(
    '"in_inbox" = "claude_verdicts"."in_inbox" or excluded.in_inbox',
  );
});

test("a normal check gets only jobs without a verdict", async () => {
  await getJobsToCheck(7, "Bluefox");

  const [, where] = runQuery.mock.calls[0][0].split(" where ");
  expect(where).toContain('"claude_verdicts"."id" is null');
  expect(where).not.toContain('"grades"."id"');
});

test("a recheck also gets jobs with a verdict, but not graded ones", async () => {
  await getJobsToCheck(7, "Bluefox", "all");

  const [, where] = runQuery.mock.calls[0][0].split(" where ");
  expect(where).toContain(
    '("claude_verdicts"."id" is null or "grades"."id" is null)',
  );
});

test("after a profile change, only ungraded jobs checked before it are outdated", async () => {
  await getJobsToCheck(7, "Bluefox", "outdated");

  const [query] = runQuery.mock.calls[0];
  expect(query).toContain(
    '("claude_verdicts"."id" is null or ("grades"."id" is null and "claude_verdicts"."created_at" < (select "profile_changed_at" from "users"',
  );
});
