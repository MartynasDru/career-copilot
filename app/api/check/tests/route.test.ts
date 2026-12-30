import { beforeEach, expect, test, vi } from "vitest";
import { POST } from "../route";

const { runDailyCheck } = vi.hoisted(() => ({ runDailyCheck: vi.fn() }));

vi.mock("@/lib/job-check/run-daily-check", () => ({ runDailyCheck }));
vi.mock("@/lib/database/users", () => ({ getOwnerId: async () => 1 }));

function post(body: string) {
  return POST(
    new Request("http://localhost/api/check", { method: "POST", body }),
  );
}

beforeEach(() => {
  runDailyCheck.mockReset();
});

test("runs the check for the user's local date", async () => {
  runDailyCheck.mockResolvedValue("done");

  const response = await post(JSON.stringify({ today: "2026-12-30" }));

  expect(await response.json()).toEqual({ status: "done" });
  expect(runDailyCheck).toHaveBeenCalledExactlyOnceWith(1, "2026-12-30");
});

test.each(["", "{}", '{"today":"2026-13-45"}'])(
  "refuses a request without a real date: %s",
  async (body) => {
    expect((await post(body)).status).toBe(400);
    expect(runDailyCheck).not.toHaveBeenCalled();
  },
);
