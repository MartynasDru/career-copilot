import { beforeEach, expect, test, vi } from "vitest";
import { getGradedJobs } from "../grades";

const { runQuery } = vi.hoisted(() => ({ runQuery: vi.fn() }));

// Tests never connect to the real database. This one hands each finished SQL
// query to runQuery, which returns made-up rows.
vi.mock("../db", async () => {
  const { drizzle } = await import("drizzle-orm/pg-proxy");
  return { db: drizzle(runQuery) };
});

/** Lists the values in the order the query selects them. */
function makeRow(verdict: [string[], string[], string] | [null, null, null]) {
  return [
    5,
    "Bluefox",
    "Frontend Engineer",
    "Vilnius",
    "https://example.com/5",
    "€60,000",
    ...verdict,
    null,
    true,
    "Good team",
    "2026-12-20 10:00:00+00",
  ];
}

beforeEach(() => {
  runQuery.mockReset().mockResolvedValue({ rows: [] });
});

test("returns the salary, skills and summary of a graded job", async () => {
  runQuery.mockResolvedValue({
    rows: [makeRow([["React", "Go"], ["React"], "Builds web pages."])],
  });

  expect(await getGradedJobs(7)).toEqual([
    {
      id: 5,
      company: "Bluefox",
      title: "Frontend Engineer",
      location: "Vilnius",
      url: "https://example.com/5",
      salary: "€60,000",
      skills: ["React", "Go"],
      matchingSkills: ["React"],
      neutralSummary: "Builds web pages.",
      takenDownAt: null,
      relevant: true,
      reason: "Good team",
      gradedAt: "2026-12-20 10:00:00+00",
    },
  ]);
});

test("keeps a graded job that Claude hasn't checked, without skills or a summary", async () => {
  runQuery.mockResolvedValue({ rows: [makeRow([null, null, null])] });

  const [job] = await getGradedJobs(7);

  expect(runQuery.mock.calls[0][0]).toContain('left join "claude_verdicts"');
  expect(job).toMatchObject({
    skills: [],
    matchingSkills: [],
    neutralSummary: null,
  });
});

test("doesn't load Claude's verdict", async () => {
  await getGradedJobs(7);

  const [query] = runQuery.mock.calls[0];
  expect(query).not.toContain('"claude_verdicts"."relevant"');
  expect(query).not.toContain('"claude_verdicts"."reason"');
  expect(query).not.toContain('"claude_verdicts"."failed_criteria"');
});
