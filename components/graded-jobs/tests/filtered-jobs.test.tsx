// @vitest-environment jsdom

import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { FilteredJobs } from "../filtered-jobs";

const { addFeedJob, removeUserAddedJob, deleteJob, gradeJob, readAdLink } =
  vi.hoisted(() => ({
    addFeedJob: vi.fn(),
    readAdLink: vi.fn(),
    removeUserAddedJob: vi.fn(),
    deleteJob: vi.fn(),
    gradeJob: vi.fn(),
  }));

vi.mock("@/app/actions", () => ({
  addFeedJob,
  removeUserAddedJob,
  deleteJob,
  gradeJob,
  readAdLink,
}));

const savedJob = {
  id: 1,
  company: "Bluefox",
  title: "Front End Engineer",
  location: "Vilnius",
  url: "https://example.com/1",
  salary: null,
  skills: ["React"],
  matchingSkills: ["React"],
  neutralSummary: "Builds web pages.",
  takenDownAt: null,
  relevant: true,
  reason: "Good team",
  gradedAt: "2026-12-20 10:00:00+00",
};
const badJob = {
  ...savedJob,
  id: 2,
  title: "Sales Manager",
  relevant: false,
  reason: null,
  gradedAt: "2026-12-18 10:00:00+00",
};
const userAddedJob = {
  id: 1, // the same id as a job, because they are in different tables
  company: "Redowl",
  title: "Web Developer",
  url: "https://example.com/added",
  skills: ["CSS"],
  reason: "Small team",
  addedAt: "2026-12-19 10:00:00+00",
};

beforeEach(() => {
  removeUserAddedJob.mockReset();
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
  {
    filter: "All",
    titles: ["Front End Engineer", "Web Developer", "Sales Manager"],
  },
  { filter: "Saved", titles: ["Front End Engineer", "Web Developer"] },
  { filter: "Not a fit", titles: ["Sales Manager"] },
])('"$filter" shows the right jobs', async ({ filter, titles }) => {
  render(
    <FilteredJobs jobs={[savedJob, badJob]} userAddedJobs={[userAddedJob]} />,
  );

  await userEvent.click(screen.getByRole("button", { name: filter }));

  expect(getTitles()).toEqual(titles);
});

test("a grade can be changed, starting from the saved reason", async () => {
  render(<FilteredJobs jobs={[savedJob]} userAddedJobs={[]} />);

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
  render(<FilteredJobs jobs={[savedJob]} userAddedJobs={[]} />);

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
      userAddedJobs={[]}
    />,
  );

  const [open, takenDown] = screen.getAllByRole("listitem");

  expect(within(open).queryByText("This ad was taken down.")).toBeNull();
  within(takenDown).getByText("This ad was taken down."); // throws if missing
});

test("a user-added job can be deleted, but not regraded", async () => {
  vi.spyOn(window, "confirm").mockReturnValue(true);
  render(<FilteredJobs jobs={[]} userAddedJobs={[userAddedJob]} />);

  expect(screen.queryByRole("button", { name: "Change grade" })).toBeNull();

  await clickOnFirstCard("Delete");
  expect(removeUserAddedJob).toHaveBeenCalledExactlyOnceWith(1);
  expect(deleteJob).not.toHaveBeenCalled();
});

test("the tip counts every saved job until there are 3", () => {
  const { rerender } = render(
    <FilteredJobs jobs={[savedJob, badJob]} userAddedJobs={[userAddedJob]} />,
  );
  screen.getByText(/Saved so far: 2/); // throws if missing

  rerender(
    <FilteredJobs
      jobs={[savedJob, { ...savedJob, id: 3 }]}
      userAddedJobs={[userAddedJob]}
    />,
  );
  expect(screen.queryByText(/Saved so far/)).toBeNull();
});

test("says which ad was added, and closes the form", async () => {
  readAdLink.mockResolvedValue({
    status: "in feed",
    job: { id: 1, title: "Front End Engineer", company: "Bluefox" },
  });
  render(<FilteredJobs jobs={[savedJob]} userAddedJobs={[]} />);

  await userEvent.click(screen.getByRole("button", { name: "+ Add ad" }));
  await userEvent.type(
    screen.getByLabelText("Link to a job you like"),
    "https://example.com/1",
  );
  await userEvent.click(screen.getByRole("button", { name: "Next" }));
  await userEvent.click(await screen.findByRole("button", { name: "Save ad" }));

  expect((await screen.findByText(/^Job ad added/)).textContent).toBe(
    "Job ad added: Front End Engineer",
  );
  expect(screen.queryByRole("button", { name: "Save ad" })).toBeNull();
});
