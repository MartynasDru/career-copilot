import { expect, test } from "vitest";
import { getLoginError } from "../get-login-error";

test("says No access only when the account isn't allowed", () => {
  expect(getLoginError("AccessDenied")).toMatch(/^No access/);
  expect(getLoginError("OAuthCallback")).toMatch(/try again/);
  expect(getLoginError(undefined)).toBeNull();
});
