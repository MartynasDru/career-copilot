import { beforeEach, expect, test, vi } from "vitest";
import { isCheckDue } from "../is-check-due";

const { getLastCheckDay, getProfile } = vi.hoisted(() => ({
  getLastCheckDay: vi.fn(),
  getProfile: vi.fn(),
}));

// Tests never connect to the real database.
vi.mock("../../database/last-check-day", () => ({ getLastCheckDay }));
vi.mock("../../database/profile", () => ({ getProfile }));

const profile = {
  cv: "Engineer",
  preferences: "Remote",
  selectedCompanyIds: [1],
};

beforeEach(() => {
  getLastCheckDay.mockReset().mockResolvedValue(null);
  getProfile.mockReset().mockResolvedValue(profile);
});

test.each([
  { name: "before the first check", lastCheckDay: null, due: true },
  { name: "on a new day", lastCheckDay: "2026-12-30", due: true },
  { name: "again on the same day", lastCheckDay: "2026-12-31", due: false },
  { name: "when the date went back", lastCheckDay: "2027-01-01", due: false },
])("$name: $due", async ({ lastCheckDay, due }) => {
  getLastCheckDay.mockResolvedValue(lastCheckDay);

  expect(await isCheckDue(7, "2026-12-31")).toBe(due);
  expect(getLastCheckDay).toHaveBeenCalledExactlyOnceWith(7);
});

test.each([
  { name: "the CV", change: { cv: null } },
  { name: "the preferences", change: { preferences: null } },
  { name: "the companies", change: { selectedCompanyIds: null } },
  { name: "every company", change: { selectedCompanyIds: [] } },
])("no check starts without $name", async ({ change }) => {
  getProfile.mockResolvedValue({ ...profile, ...change });

  expect(await isCheckDue(7, "2026-12-31")).toBe(false);
});
