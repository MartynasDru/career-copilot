import { beforeEach, expect, test, vi } from "vitest";
import { linkOwner } from "../users";

const { runQuery } = vi.hoisted(() => ({ runQuery: vi.fn() }));

// Made-up database, as in check-state.test.ts.
vi.mock("../db", async () => {
  const { drizzle } = await import("drizzle-orm/pg-proxy");
  return { db: drizzle(runQuery) };
});

beforeEach(() => {
  runQuery.mockReset().mockResolvedValue({ rows: [] });
});

test("login uses the existing row instead of creating a new one", async () => {
  runQuery.mockResolvedValue({ rows: [[7]] });

  expect(await linkOwner("g1")).toBe(true);

  const queries = runQuery.mock.calls.map(([query]) => query as string);
  expect(queries.some((query) => query.startsWith("insert"))).toBe(false);

  const [query, params] = runQuery.mock.calls[1];
  expect(query).toMatch(/^update "users" set "google_id" = \$1/);
  expect(params).toEqual(["g1", 7, "g1"]);
});

test("doesn't replace another Google account", async () => {
  runQuery.mockResolvedValueOnce({ rows: [[7]] }); // the owner's row

  expect(await linkOwner("g2")).toBe(false); // the database changed no row
  expect(runQuery.mock.calls[1][0]).toContain(
    '("users"."google_id" is null or "users"."google_id" = $3)',
  );
});
