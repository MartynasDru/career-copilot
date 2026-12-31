// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { Menu } from "../menu";

const { usePathname } = vi.hoisted(() => ({ usePathname: vi.fn() }));

vi.mock("next/navigation", () => ({ usePathname }));

afterEach(cleanup);

test.each([
  { address: "/", openPage: "Inbox" },
  { address: "/graded", openPage: "Graded" },
  { address: "/profile", openPage: "Profile" },
])('marks "$openPage" as the open page', ({ address, openPage }) => {
  usePathname.mockReturnValue(address);
  render(<Menu inboxCount={null} gradedCount={null} account={null} />);

  // Screen readers use "current" to say which page is open.
  const openLinks = screen.getAllByRole("link", { current: "page" });

  expect(openLinks.map((link) => link.textContent)).toEqual([openPage]);
});
