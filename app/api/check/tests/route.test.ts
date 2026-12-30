import { beforeEach, expect, test, vi } from "vitest";
import { POST } from "../route";

const { getUserId, runDailyCheck } = vi.hoisted(() => ({
  getUserId: vi.fn(),
  runDailyCheck: vi.fn(),
}));

vi.mock("@/lib/job-check/run-daily-check", () => ({ runDailyCheck }));
vi.mock("@/lib/auth/current-user", () => ({ getUserId }));

function post(body: string) {
  return POST(
    new Request("http://localhost/api/check", { method: "POST", body }),
  );
}

beforeEach(() => {
  getUserId.mockReset().mockResolvedValue(1);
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

test("refuses a visitor who isn't logged in", async () => {
  getUserId.mockResolvedValue(null);

  const response = await post(JSON.stringify({ today: "2026-12-30" }));

  expect(response.status).toBe(401);
  expect(runDailyCheck).not.toHaveBeenCalled();
});
