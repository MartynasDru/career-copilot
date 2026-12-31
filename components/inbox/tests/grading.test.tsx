// @vitest-environment jsdom

import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { InboxView } from "../inbox-view";
import { makeJob } from "./make-job";

const { gradeJob, useSearchParams } = vi.hoisted(() => ({
  gradeJob: vi.fn(),
  useSearchParams: vi.fn(),
}));

vi.mock("next/navigation", () => ({ useSearchParams }));
vi.mock("@/app/actions", () => ({ gradeJob }));

const jobs = [
  makeJob(3, "Web Engineer"),
  makeJob(2, "Product Engineer"),
  makeJob(1, "Mobile Engineer"),
];

beforeEach(() => {
  gradeJob.mockReset();
  placeButtons({ top: 700, bottom: 760 }); // inside the test page, 768 px high
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

function openJob(id: number) {
  window.history.replaceState(null, "", `/?job=${id}`);
  useSearchParams.mockReturnValue(new URLSearchParams(`job=${id}`));
  render(<InboxView jobs={jobs}>{null}</InboxView>);
}

/** The pretend browser page has no sizes, so the test says where the buttons are. */
function placeButtons({ top, bottom }: { top: number; bottom: number }) {
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockReturnValue(
    new DOMRect(0, top, 100, bottom - top),
  );
}

function getAddress() {
  return window.location.pathname + window.location.search;
}

test.each([
  { key: "r", relevant: true },
  { key: "R", relevant: true },
  { key: "n", relevant: false },
])('the "$key" key grades the selected job', async ({ key, relevant }) => {
  openJob(2);
  await userEvent.keyboard(key);

  expect(gradeJob).toHaveBeenCalledExactlyOnceWith(2, { relevant, reason: "" });
});

test("R and N only add letters while the user types a reason", async () => {
  openJob(2);
  const reason = screen.getByLabelText("Reason (optional)");
  await userEvent.type(reason, "rn");

  expect(gradeJob).not.toHaveBeenCalled();
  expect(screen.getByDisplayValue("rn")).toBeTruthy();
});

test("Ctrl+R reloads the page and doesn't grade", async () => {
  openJob(2);
  await userEvent.keyboard("{Control>}r{/Control}");

  expect(gradeJob).not.toHaveBeenCalled();
});

test.each([
  { where: "hidden", top: 0, bottom: 0 },
  { where: "scrolled away", top: -200, bottom: -140 },
])("the keys do nothing while the buttons are $where", async (position) => {
  placeButtons(position);
  openJob(2);
  await userEvent.keyboard("r");

  expect(gradeJob).not.toHaveBeenCalled();
});

test("a second key press does nothing while the grade is being saved", async () => {
  let finishSaving = () => {};
  gradeJob.mockReturnValue(
    new Promise<void>((resolve) => (finishSaving = resolve)),
  );
  openJob(2);
  await userEvent.keyboard("rn");

  expect(gradeJob).toHaveBeenCalledOnce();

  finishSaving();
  await waitFor(() => expect(getAddress()).toBe("/?job=1"));
});

test("after grading, the job below opens", async () => {
  openJob(3);
  await userEvent.click(screen.getByRole("button", { name: "Not relevant" }));

  await waitFor(() => expect(getAddress()).toBe("/?job=2"));
});

test("after grading the last job, the list shows again", async () => {
  openJob(1);
  await userEvent.keyboard("n");

  await waitFor(() => expect(getAddress()).toBe("/"));
});

test("the job stays open when its grade wasn't saved", async () => {
  gradeJob.mockRejectedValue(new Error("database error"));
  openJob(3);
  await userEvent.keyboard("r");

  expect((await screen.findByRole("alert")).textContent).toContain(
    "wasn't saved",
  );
  expect(getAddress()).toBe("/?job=3");
});
