// @vitest-environment jsdom
// jsdom is a pretend browser page, so the test can click real buttons.

import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { GradeForm } from "../grade-form";

const { gradeJob } = vi.hoisted(() => ({ gradeJob: vi.fn() }));

vi.mock("@/app/actions", () => ({ gradeJob }));

beforeEach(() => {
  gradeJob.mockReset();
  render(<GradeForm jobId={5} />);
});

afterEach(cleanup);

function getButton(name: string) {
  return screen.getByRole<HTMLButtonElement>("button", { name });
}

test.each([
  { button: "Relevant, keep it", relevant: true },
  { button: "Not relevant", relevant: false },
])(
  '"$button" saves the grade with the reason',
  async ({ button, relevant }) => {
    await userEvent.type(
      screen.getByLabelText("Reason (optional)"),
      "Good team",
    );
    await userEvent.click(getButton(button));

    expect(gradeJob).toHaveBeenCalledExactlyOnceWith(5, {
      relevant,
      reason: "Good team",
    });
  },
);

test("a job can be graded without a reason", async () => {
  await userEvent.click(getButton("Not relevant"));

  expect(gradeJob).toHaveBeenCalledWith(5, { relevant: false, reason: "" });
});

test("the buttons are off while the grade is being saved", async () => {
  let finishSaving = () => {};
  gradeJob.mockReturnValue(
    new Promise<void>((resolve) => {
      finishSaving = resolve;
    }),
  );

  await userEvent.click(getButton("Relevant, keep it"));

  expect(getButton("Relevant, keep it").disabled).toBe(true);
  expect(getButton("Not relevant").disabled).toBe(true);

  // React waits for all running saves together, so an unfinished one would
  // keep the buttons off in the next test too.
  finishSaving();
  await waitFor(() =>
    expect(getButton("Relevant, keep it").disabled).toBe(false),
  );
});

test("says so when saving fails, and keeps the reason", async () => {
  gradeJob.mockRejectedValue(new Error("database error"));
  const reason =
    screen.getByLabelText<HTMLTextAreaElement>("Reason (optional)");

  await userEvent.type(reason, "Good team");
  await userEvent.click(getButton("Relevant, keep it"));

  expect((await screen.findByRole("alert")).textContent).toContain(
    "wasn't saved",
  );
  expect(reason.value).toBe("Good team");
  // The buttons turn back on a moment after the message appears.
  await waitFor(() =>
    expect(getButton("Relevant, keep it").disabled).toBe(false),
  );
});
