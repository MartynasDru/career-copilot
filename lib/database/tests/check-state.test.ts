import { beforeEach, expect, test, vi } from "vitest";
import { finishCheck, lockCheck } from "../check-state";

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

test("locks only when nobody else has a lock that still counts", async () => {
  runQuery.mockResolvedValueOnce({ rows: [[7]] });

  expect(await lockCheck(7)).toBe(true);
  expect(await lockCheck(7)).toBe(false); // the database changed no row

  // One query looks and locks, so there is no gap for a second device.
  expect(runQuery).toHaveBeenCalledTimes(2);
  expect(runQuery.mock.calls[0][0]).toContain(
    '("users"."check_locked_until" is null or "users"."check_locked_until" < CURRENT_TIMESTAMP)',
  );
});

test("finishes the day only if the companies are still the same", async () => {
  await finishCheck(7, "2026-12-30", [1, 2]);

  const [query, params] = runQuery.mock.calls[0];
  expect(query).toContain('"users"."selected_company_ids" = $3');
  expect(params).toEqual(["2026-12-30", 7, "{1,2}"]);
});
