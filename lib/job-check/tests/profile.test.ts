import { expect, test, vi } from "vitest";
import { getFilledProfile } from "../profile";

const { getProfile } = vi.hoisted(() => ({ getProfile: vi.fn() }));

// Tests never connect to the real database.
vi.mock("../../database/profile", () => ({ getProfile }));

const profile = {
  cv: "Frontend engineer, React",
  preferences: "Remote roles",
  selectedCompanyIds: [1, 2],
};

test("returns the user's saved profile", async () => {
  getProfile.mockResolvedValue(profile);

  expect(await getFilledProfile(7)).toEqual(profile);
  expect(getProfile).toHaveBeenCalledExactlyOnceWith(7);
});

test.each(["cv", "preferences", "selectedCompanyIds"])(
  "says what to do when %s is missing",
  async (part) => {
    getProfile.mockResolvedValue({ ...profile, [part]: null });

    await expect(getFilledProfile(7)).rejects.toThrow("Open the Profile page");
  },
);
