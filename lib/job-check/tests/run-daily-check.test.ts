import { beforeEach, expect, test, vi } from "vitest";
import { runDailyCheck } from "../run-daily-check";

const mocks = vi.hoisted(() => ({
  checkCompanies: vi.fn(),
  finishCheck: vi.fn(),
  isCheckDue: vi.fn(),
  lockCheck: vi.fn(),
  unlockCheck: vi.fn(),
}));

vi.mock("../../database/check-state", () => ({
  finishCheck: mocks.finishCheck,
  lockCheck: mocks.lockCheck,
  unlockCheck: mocks.unlockCheck,
}));
vi.mock("../../database/profile", () => ({
  getProfile: async () => ({ selectedCompanyIds: [1, 2] }),
}));
vi.mock("../check-companies", () => ({ checkCompanies: mocks.checkCompanies }));
vi.mock("../is-check-due", () => ({ isCheckDue: mocks.isCheckDue }));

const today = "2026-12-30";

beforeEach(() => {
  vi.resetAllMocks();
  mocks.lockCheck.mockResolvedValue(true);
  mocks.isCheckDue.mockResolvedValue(true);
});

test("checks new and outdated jobs, then finishes the day", async () => {
  expect(await runDailyCheck(7, today)).toBe("done");

  expect(mocks.isCheckDue).toHaveBeenCalledExactlyOnceWith(7, today);
  expect(mocks.checkCompanies).toHaveBeenCalledExactlyOnceWith({
    userId: 7,
    recheck: "outdated",
  });
  expect(mocks.finishCheck).toHaveBeenCalledExactlyOnceWith(7, today, [1, 2]);
  expect(mocks.unlockCheck).toHaveBeenCalledExactlyOnceWith(7);
});

test("a reload after the day's check checks nothing", async () => {
  mocks.isCheckDue.mockResolvedValue(false);

  expect(await runDailyCheck(7, today)).toBe("done");
  expect(mocks.checkCompanies).not.toHaveBeenCalled();
  expect(mocks.unlockCheck).toHaveBeenCalledOnce();
});

test("does nothing while another tab or device runs the check", async () => {
  mocks.lockCheck.mockResolvedValue(false);

  expect(await runDailyCheck(7, today)).toBe("busy");
  expect(mocks.checkCompanies).not.toHaveBeenCalled();
  expect(mocks.unlockCheck).not.toHaveBeenCalled(); // it isn't our lock
});

test("a check that stops with an error isn't finished, so it can continue", async () => {
  mocks.checkCompanies.mockRejectedValue(new Error("the database is down"));

  await expect(runDailyCheck(7, today)).rejects.toThrow();
  expect(mocks.finishCheck).not.toHaveBeenCalled();
  expect(mocks.unlockCheck).toHaveBeenCalledOnce();
});
