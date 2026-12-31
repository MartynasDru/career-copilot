// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { AccountMenu } from "../account-menu";

const { signOut } = vi.hoisted(() => ({ signOut: vi.fn() }));

vi.mock("next-auth/react", () => ({ signOut }));

beforeEach(() => {
  signOut.mockReset();
  render(
    <>
      <AccountMenu name="Alex Morgan" email="alex@example.com" />
      <button>Another button</button>
    </>,
  );
});

afterEach(cleanup);

function getAccountButton() {
  return screen.getByRole("button", { name: "Alex Morgan" });
}

/** Hidden parts are not found by their role. */
function isOpen() {
  return screen.queryByRole("button", { name: "Log out" }) !== null;
}

test("logs out with two clicks, and not with the first one", async () => {
  expect(isOpen()).toBe(false);

  await userEvent.click(getAccountButton());
  screen.getByText("alex@example.com"); // throws if missing
  expect(signOut).not.toHaveBeenCalled();

  await userEvent.click(screen.getByRole("button", { name: "Log out" }));
  expect(signOut).toHaveBeenCalledExactlyOnceWith({ callbackUrl: "/login" });
});

test.each([
  { how: "a second click", close: () => userEvent.click(getAccountButton()) },
  {
    how: "a click outside",
    close: () => userEvent.click(screen.getByText("Another button")),
  },
  { how: "Escape", close: () => userEvent.keyboard("{Escape}") },
])("$how closes it", async ({ close }) => {
  await userEvent.click(getAccountButton());
  expect(isOpen()).toBe(true);

  await close();
  expect(isOpen()).toBe(false);
  expect(signOut).not.toHaveBeenCalled();
});

test("the demo can replace the logout, so it never ends a real login", async () => {
  cleanup();
  const onLogOut = vi.fn();
  render(
    <AccountMenu
      name="Alex Morgan"
      email="alex@example.com"
      onLogOut={onLogOut}
    />,
  );

  await userEvent.click(getAccountButton());
  await userEvent.click(screen.getByRole("button", { name: "Log out" }));

  expect(onLogOut).toHaveBeenCalledOnce();
  expect(signOut).not.toHaveBeenCalled();
});

test("works with only the keyboard", async () => {
  await userEvent.tab();
  await userEvent.keyboard("{Enter}");
  await userEvent.tab();
  expect(document.activeElement?.textContent).toBe("Log out");

  await userEvent.keyboard("{Escape}");
  expect(isOpen()).toBe(false);
  expect(document.activeElement).toBe(getAccountButton());

  await userEvent.keyboard("{Enter}");
  await userEvent.tab();
  await userEvent.tab(); // past "Log out"
  expect(isOpen()).toBe(false);
});
