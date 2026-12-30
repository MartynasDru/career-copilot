import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { canLogIn } from "../can-log-in";

const { linkOwner } = vi.hoisted(() => ({ linkOwner: vi.fn() }));

vi.mock("../../database/users", () => ({ linkOwner }));

const owner = { sub: "g1", email: "owner@example.com", email_verified: true };

beforeEach(() => {
  linkOwner.mockReset().mockResolvedValue(true);
  vi.stubEnv("OWNER_EMAIL", "Owner@example.com");
});

afterEach(() => {
  vi.unstubAllEnvs();
});

test("lets the owner in and connects their Google account", async () => {
  expect(await canLogIn(owner)).toBe(true);
  expect(linkOwner).toHaveBeenCalledExactlyOnceWith("g1");
});

test.each([
  { name: "another email", account: { ...owner, email: "a@example.com" } },
  { name: "no email", account: { ...owner, email: undefined } },
  {
    name: "an email Google hasn't verified",
    account: { ...owner, email_verified: false },
  },
  { name: "no Google id", account: { ...owner, sub: undefined } },
])("blocks $name", async ({ account }) => {
  expect(await canLogIn(account)).toBe(false);
  expect(linkOwner).not.toHaveBeenCalled();
});

test("blocks everyone when OWNER_EMAIL is empty", async () => {
  vi.stubEnv("OWNER_EMAIL", "");

  expect(await canLogIn(owner)).toBe(false);
  expect(await canLogIn({ ...owner, email: "" })).toBe(false);
});

test("blocks the owner's email if the row has another Google account", async () => {
  linkOwner.mockResolvedValue(false);

  expect(await canLogIn(owner)).toBe(false);
});
