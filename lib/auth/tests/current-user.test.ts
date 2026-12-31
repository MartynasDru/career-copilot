import { beforeEach, expect, test, vi } from "vitest";
import { getAccount, getUserId, requireUserId } from "../current-user";

const { findUserId, getServerSession } = vi.hoisted(() => ({
  findUserId: vi.fn(),
  getServerSession: vi.fn(),
}));

vi.mock("next-auth", () => ({ getServerSession }));
vi.mock("../auth-options", () => ({ authOptions: {} }));
vi.mock("../../database/users", () => ({ findUserId }));

beforeEach(() => {
  findUserId.mockReset().mockResolvedValue(null);
  getServerSession.mockReset().mockResolvedValue(null);
});

test("finds the user by the Google id in the login cookie", async () => {
  getServerSession.mockResolvedValue({ googleId: "g1" });
  findUserId.mockResolvedValue(7);

  expect(await requireUserId()).toBe(7);
  expect(findUserId).toHaveBeenCalledExactlyOnceWith("g1");
});

test("sends a visitor who isn't logged in to the login page", async () => {
  expect(await getUserId()).toBeNull();
  await expect(requireUserId()).rejects.toThrow("NEXT_REDIRECT");
  expect(findUserId).not.toHaveBeenCalled();
});

test("refuses a login cookie whose Google account has no user", async () => {
  getServerSession.mockResolvedValue({ googleId: "stranger" });

  await expect(requireUserId()).rejects.toThrow("NEXT_REDIRECT");
});

test.each([
  { name: "Alex Morgan", shownName: "Alex Morgan" },
  { name: null, shownName: "alex@example.com" },
])("an account named $name is shown as $shownName", async (account) => {
  const email = "alex@example.com";
  getServerSession.mockResolvedValue({ user: { name: account.name, email } });

  expect(await getAccount()).toEqual({ name: account.shownName, email });
});

test("a visitor who isn't logged in has no account", async () => {
  expect(await getAccount()).toBeNull();
});
