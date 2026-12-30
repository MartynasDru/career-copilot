import { beforeEach, expect, test, vi } from "vitest";
import { getProfile, saveProfile } from "../profile";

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

test("returns empty parts before the first save", async () => {
  runQuery.mockResolvedValue({ rows: [[null, null, null]] });

  expect(await getProfile(7)).toEqual({
    cv: null,
    preferences: null,
    selectedCompanyIds: null,
  });
});

test("changes only this user's profile", async () => {
  await saveProfile(7, {
    cv: "Frontend engineer",
    preferences: "Remote roles",
    selectedCompanyIds: [1, 3],
  });

  expect(runQuery).toHaveBeenCalledOnce();
  const [query, params] = runQuery.mock.calls[0];
  expect(query).toMatch(/where "users"."id" = \$\d+$/);
  expect(params.slice(0, 3)).toEqual([
    "Frontend engineer",
    "Remote roles",
    "{1,3}",
  ]);
  expect(params.at(-1)).toBe(7);
});
