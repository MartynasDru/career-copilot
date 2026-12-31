// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import type { InboxJob } from "@/lib/database/inbox";
import { InboxView } from "../inbox-view";
import { makeJob } from "./make-job";

const { useSearchParams } = vi.hoisted(() => ({ useSearchParams: vi.fn() }));

vi.mock("next/navigation", () => ({ useSearchParams }));
vi.mock("@/app/actions", () => ({ gradeJob: vi.fn() }));

const jobs = [makeJob(3, "Web Engineer"), makeJob(2, "Product Engineer")];

beforeEach(() => setAddress(""));
afterEach(cleanup);

function setAddress(search: string) {
  useSearchParams.mockReturnValue(new URLSearchParams(search));
}

function showInbox(shownJobs: InboxJob[]) {
  return <InboxView jobs={shownJobs}>{null}</InboxView>;
}

function getSelectedTitle() {
  return screen.getByRole("heading", { level: 2 }).textContent;
}

test("opens the job in the address", () => {
  setAddress("job=2");
  render(showInbox(jobs));

  expect(getSelectedTitle()).toBe("Product Engineer");
});

test.each(["", "job=99", "job=abc"])(
  'opens the first job when the address has "%s"',
  (search) => {
    setAddress(search);
    render(showInbox(jobs));

    expect(getSelectedTitle()).toBe("Web Engineer");
  },
);

test("new jobs don't replace the selected job or the typed reason", async () => {
  const { rerender } = render(showInbox(jobs));
  await userEvent.type(screen.getByLabelText("Reason (optional)"), "Good team");

  rerender(showInbox([makeJob(4, "Mobile Engineer"), ...jobs]));

  expect(screen.getByRole("link", { name: /Mobile Engineer/ })).toBeTruthy();
  expect(getSelectedTitle()).toBe("Web Engineer");
  expect(screen.getByDisplayValue("Good team")).toBeTruthy();
});

test("opens another job when the selected one leaves the inbox", () => {
  const { rerender } = render(showInbox(jobs));

  rerender(showInbox([jobs[1]]));

  expect(getSelectedTitle()).toBe("Product Engineer");
});
