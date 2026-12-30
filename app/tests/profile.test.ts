import { beforeEach, expect, test, vi } from "vitest";
import { updateProfile } from "../actions";

const { refresh, saveProfile } = vi.hoisted(() => ({
  refresh: vi.fn(),
  saveProfile: vi.fn(),
}));

vi.mock("next/cache", () => ({ refresh }));
vi.mock("../../lib/database/profile", () => ({ saveProfile }));
vi.mock("../../lib/auth/current-user", () => ({
  requireUserId: async () => 1,
}));

const profile = {
  cv: "Engineer",
  preferences: "Remote",
  selectedCompanyIds: [1, 2],
};

beforeEach(() => {
  refresh.mockReset();
  saveProfile.mockReset();
});

test("saves the profile without extra spaces", async () => {
  await updateProfile({ ...profile, cv: " Engineer\n" });

  expect(saveProfile).toHaveBeenCalledExactlyOnceWith(1, profile);
  expect(refresh).toHaveBeenCalledOnce();
});

test.each([
  { name: "an empty CV", change: { cv: "  " } },
  { name: "empty preferences", change: { preferences: "" } },
  { name: "no companies", change: { selectedCompanyIds: [] } },
  { name: "a wrong company id", change: { selectedCompanyIds: [-1] } },
])("refuses $name", async ({ change }) => {
  await expect(updateProfile({ ...profile, ...change })).rejects.toThrow();

  expect(saveProfile).not.toHaveBeenCalled();
});
