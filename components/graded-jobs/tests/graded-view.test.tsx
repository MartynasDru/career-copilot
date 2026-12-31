// @vitest-environment jsdom

import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import type { GradedJob } from "@/lib/database/grades";
import type { UserAddedJob } from "@/lib/database/user-added-jobs";
import { DemoContext } from "../../shared/demo-context";
import { GradedView } from "../graded-view";

const {
  addFeedJob,
  deleteJob,
  gradeJob,
  readAdLink,
  removeUserAddedJob,
  useSearchParams,
} = vi.hoisted(() => ({
  addFeedJob: vi.fn(),
  readAdLink: vi.fn(),
  deleteJob: vi.fn(),
  gradeJob: vi.fn(),
  removeUserAddedJob: vi.fn(),
  useSearchParams: vi.fn(),
}));

vi.mock("next/navigation", () => ({ useSearchParams }));
vi.mock("@/app/actions", () => ({
  addFeedJob,
  deleteJob,
  gradeJob,
  readAdLink,
  removeUserAddedJob,
}));

const webJob: GradedJob = {
  id: 1,
  company: "Bluefox",
  title: "Web Engineer",
  location: "Vilnius",
  url: "https://example.com/1",
  salary: "€60,000",
  skills: ["React"],
  matchingSkills: ["React"],
  neutralSummary: "Builds web pages.",
  takenDownAt: null,
  relevant: true,
  reason: "Good team",
  gradedAt: "2026-12-20 10:00:00+00",
};
const mobileJob: GradedJob = {
  ...webJob,
  id: 2,
  title: "Mobile Engineer",
  gradedAt: "2026-12-17 10:00:00+00",
};
const salesJob: GradedJob = {
  ...webJob,
  id: 3,
  title: "Sales Manager",
  relevant: false,
  reason: null,
  gradedAt: "2026-12-18 10:00:00+00",
};
const addedJob: UserAddedJob = {
  id: 1, // the same id as a feed job, because they are in different tables
  company: "Redowl",
  title: "UI Developer",
  url: "https://example.com/added",
  skills: ["CSS"],
  reason: "Small team",
  addedAt: "2026-12-19 10:00:00+00",
};

beforeEach(() => {
  vi.resetAllMocks();
  openAddress("/graded");
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

function openAddress(address: string) {
  window.history.replaceState(null, "", address);
  useSearchParams.mockReturnValue(new URLSearchParams(window.location.search));
}

function renderJobs(jobs = [webJob, mobileJob, salesJob], added = [addedJob]) {
  render(<GradedView jobs={jobs} userAddedJobs={added} />);
}

function makeDemo() {
  return { gradeJob: vi.fn(), deleteJob: vi.fn(), saveProfile: vi.fn() };
}

function getAddress() {
  return window.location.pathname + window.location.search;
}

/** The links in the list have an address with a job in it. */
function getListLinks() {
  return screen
    .queryAllByRole("link")
    .filter((link) => link.getAttribute("href")?.includes("?job="));
}

function getSelectedTitle() {
  return screen.getByRole("heading", { level: 2 }).textContent;
}

async function click(name: string) {
  await userEvent.click(screen.getByRole("button", { name }));
}

test("starts with the relevant jobs, last graded or added first", () => {
  renderJobs();

  expect(getListLinks().map((link) => link.getAttribute("href"))).toEqual([
    "/graded?job=1",
    "/graded?job=added-1",
    "/graded?job=2",
  ]);
  expect(getSelectedTitle()).toBe("Web Engineer");
});

test.each([
  { filter: "Not relevant", count: 1 },
  { filter: "All", count: 4 },
])('"$filter" shows $count jobs', async ({ filter, count }) => {
  renderJobs();
  await click(filter);

  expect(getListLinks()).toHaveLength(count);
});

test("says so when a filter has no jobs", async () => {
  renderJobs([webJob], []);
  await click("Not relevant");

  screen.getByText("No jobs here yet."); // throws if missing
  expect(screen.queryByRole("heading", { level: 2 })).toBeNull();
});

test('"Show more" adds 20 jobs, until all are shown', async () => {
  const jobs = Array.from({ length: 45 }, (_, i) => ({ ...webJob, id: i + 1 }));
  renderJobs(jobs, []);
  expect(getListLinks()).toHaveLength(20);

  await click("Show more");
  expect(getListLinks()).toHaveLength(40);

  await click("Show more");
  expect(getListLinks()).toHaveLength(45);
  expect(screen.queryByRole("button", { name: "Show more" })).toBeNull();
});

test("the list reaches the selected job, even past the first 20", () => {
  const jobs = Array.from({ length: 45 }, (_, i) => ({ ...webJob, id: i + 1 }));
  openAddress("/graded?job=30");
  renderJobs(jobs, []);

  expect(
    getListLinks().filter((link) => link.getAttribute("aria-current")),
  ).toHaveLength(1);
});

test("the next job opens when a new grade takes the job out of the filter", async () => {
  renderJobs();
  await click("Change grade");
  await userEvent.type(screen.getByLabelText("Reason (optional)"), ", too far");
  // The filter has the same name, and comes first on the page.
  await userEvent.click(
    screen.getAllByRole("button", { name: "Not relevant" })[1],
  );

  expect(gradeJob).toHaveBeenCalledExactlyOnceWith(1, {
    relevant: false,
    reason: "Good team, too far",
  });
  await waitFor(() => expect(getAddress()).toBe("/graded?job=added-1"));
});

test("the job stays open when it is still in the filter", async () => {
  openAddress("/graded?job=2");
  renderJobs();
  await click("Change grade");
  await click("Relevant, keep it");

  // The form closes after saving.
  await waitFor(() =>
    expect(screen.queryByLabelText("Reason (optional)")).toBeNull(),
  );
  expect(getAddress()).toBe("/graded?job=2");
});

test("deletes a job only after I confirm, then opens the next one", async () => {
  const confirm = vi.spyOn(window, "confirm").mockReturnValue(false);
  renderJobs();

  await click("Delete");
  expect(deleteJob).not.toHaveBeenCalled();

  confirm.mockReturnValue(true);
  await click("Delete");
  expect(deleteJob).toHaveBeenCalledExactlyOnceWith(1);
  await waitFor(() => expect(getAddress()).toBe("/graded?job=added-1"));
});

test("the job stays open when it wasn't deleted", async () => {
  vi.spyOn(window, "confirm").mockReturnValue(true);
  deleteJob.mockRejectedValue(new Error("database error"));
  renderJobs();
  await click("Delete");

  expect((await screen.findByRole("alert")).textContent).toContain(
    "wasn't deleted",
  );
  expect(getAddress()).toBe("/graded");
});

test("a user-added job can be deleted, but not regraded", async () => {
  vi.spyOn(window, "confirm").mockReturnValue(true);
  openAddress("/graded?job=added-1");
  renderJobs();

  expect(getSelectedTitle()).toBe("UI Developer");
  expect(screen.queryByRole("button", { name: "Change grade" })).toBeNull();

  await click("Delete");
  expect(removeUserAddedJob).toHaveBeenCalledExactlyOnceWith(1);
  expect(deleteJob).not.toHaveBeenCalled();
});

test("a taken-down ad says so in the list and in the job", () => {
  renderJobs([{ ...webJob, takenDownAt: "2026-12-21 10:00:00+00" }], []);

  screen.getByText("Relevant · Ad taken down"); // throws if missing
  screen.getByText("This ad was taken down.");
});

test("the tip counts every relevant job until there are 3", () => {
  renderJobs([webJob, salesJob]);
  screen.getByText(/Relevant so far: 2/); // throws if missing

  cleanup();
  renderJobs([webJob, mobileJob]);
  expect(screen.queryByText(/Relevant so far/)).toBeNull();
});

test("after adding an ad, says which one, closes the form and shows the relevant jobs", async () => {
  readAdLink.mockResolvedValue({
    status: "in feed",
    job: { id: 1, title: "Web Engineer", company: "Bluefox" },
  });
  renderJobs();
  await click("Not relevant");

  await click("Add ad");
  await userEvent.type(
    screen.getByLabelText("Link to a job you like"),
    "https://example.com/1",
  );
  await click("Next");
  await userEvent.click(await screen.findByRole("button", { name: "Save ad" }));

  expect((await screen.findByText(/^Job ad added/)).textContent).toBe(
    "Job ad added: Web Engineer",
  );
  expect(screen.queryByRole("button", { name: "Save ad" })).toBeNull();
  expect(getListLinks()).toHaveLength(3);
});

test("the demo changes its own jobs, never the saved ones", async () => {
  vi.spyOn(window, "confirm").mockReturnValue(true);
  const demo = makeDemo();
  render(
    <DemoContext value={demo}>
      <GradedView jobs={[webJob]} userAddedJobs={[]} page="/demo/graded" />
    </DemoContext>,
  );

  await click("Change grade");
  await click("Relevant, keep it");
  expect(demo.gradeJob).toHaveBeenCalledExactlyOnceWith(1, {
    relevant: true,
    reason: "Good team",
  });

  await click("Delete");
  expect(demo.deleteJob).toHaveBeenCalledExactlyOnceWith(1);

  expect(gradeJob).not.toHaveBeenCalled();
  expect(deleteJob).not.toHaveBeenCalled();
});

test('the demo has its own address, no "Add ad" and no real ad to open', () => {
  render(
    <DemoContext value={makeDemo()}>
      <GradedView jobs={[webJob]} userAddedJobs={[]} page="/demo/graded" />
    </DemoContext>,
  );

  expect(getListLinks().map((link) => link.getAttribute("href"))).toEqual([
    "/demo/graded?job=1",
  ]);
  expect(screen.queryByRole("button", { name: "Add ad" })).toBeNull();
  expect(screen.queryByText(/Relevant so far/)).toBeNull();
  screen.getByRole("button", { name: "Open ad" }); // throws if missing
  expect(screen.queryByRole("link", { name: "Open ad" })).toBeNull();
});
