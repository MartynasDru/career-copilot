// @vitest-environment jsdom

import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { FilteredJobs } from "../filtered-jobs";

const { deleteJob, gradeJob } = vi.hoisted(() => ({
  deleteJob: vi.fn(),
  gradeJob: vi.fn(),
}));

vi.mock("@/app/actions", () => ({ deleteJob, gradeJob }));

const savedJob = {
  id: 1,
  company: "Bluefox",
  title: "Front End Engineer",
  location: "Vilnius",
  url: "https://example.com/1",
  takenDownAt: null,
  relevant: true,
  reason: "Good team",
};
const badJob = {
  ...savedJob,
  id: 2,
  title: "Sales Manager",
  relevant: false,
  reason: null,
};

beforeEach(() => {
  deleteJob.mockReset();
  gradeJob.mockReset();
});

afterEach(cleanup);

function getTitles() {
  return screen
    .queryAllByRole("heading", { level: 3 })
    .map((heading) => heading.textContent);
}

/** Clicks a button on the first job's card. */
async function clickOnFirstCard(name: string) {
  const [card] = screen.getAllByRole("listitem");
  await userEvent.click(within(card).getByRole("button", { name }));
}

test.each([
  { filter: "All", titles: ["Front End Engineer", "Sales Manager"] },
  { filter: "Saved", titles: ["Front End Engineer"] },
  { filter: "Not a fit", titles: ["Sales Manager"] },
])('"$filter" shows the right jobs', async ({ filter, titles }) => {
  render(<FilteredJobs jobs={[savedJob, badJob]} />);

  await userEvent.click(screen.getByRole("button", { name: filter }));

  expect(getTitles()).toEqual(titles);
});

test("a grade can be changed, starting from the saved reason", async () => {
  render(<FilteredJobs jobs={[savedJob]} />);

  await clickOnFirstCard("Change grade");
  await userEvent.type(
    screen.getByLabelText("Reason (optional)"),
    ", but too far",
  );
  await clickOnFirstCard("Not relevant");

  expect(gradeJob).toHaveBeenCalledExactlyOnceWith(1, {
    relevant: false,
    reason: "Good team, but too far",
  });
  // The form closes after saving.
  expect(screen.queryByLabelText("Reason (optional)")).toBeNull();
});

test("deletes a job only after I confirm", async () => {
  const confirm = vi.spyOn(window, "confirm").mockReturnValue(false);
  render(<FilteredJobs jobs={[savedJob]} />);

  await clickOnFirstCard("Delete");
  expect(deleteJob).not.toHaveBeenCalled();

  confirm.mockReturnValue(true);
  await clickOnFirstCard("Delete");
  expect(deleteJob).toHaveBeenCalledExactlyOnceWith(1);
});

test("only a taken-down ad says so", () => {
  render(
    <FilteredJobs
      jobs={[savedJob, { ...badJob, takenDownAt: "2026-12-20 10:00:00+00" }]}
    />,
  );

  const [open, takenDown] = screen.getAllByRole("listitem");

  expect(within(open).queryByText("This ad was taken down.")).toBeNull();
  within(takenDown).getByText("This ad was taken down."); // throws if missing
});
