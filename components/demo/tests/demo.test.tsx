// @vitest-environment jsdom

import {
  cleanup,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import * as actions from "@/app/actions";
import { DemoGraded } from "../demo-graded";
import { DemoInbox } from "../demo-inbox";
import { demoGradedJobs, demoInboxJobs } from "../demo-jobs";
import { DemoLayout } from "../demo-layout";
import { DemoProfile } from "../demo-profile";
import { demoCompanies, demoProfile } from "../demo-profile-data";

const { usePathname, useSearchParams } = vi.hoisted(() => ({
  usePathname: vi.fn(),
  useSearchParams: vi.fn(),
}));

vi.mock("next/navigation", () => ({ usePathname, useSearchParams }));
vi.mock("@/app/actions", () => ({
  gradeJob: vi.fn(),
  deleteJob: vi.fn(),
  removeUserAddedJob: vi.fn(),
  updateProfile: vi.fn(),
}));
vi.mock("next-auth/react", () => ({ signOut: vi.fn() }));

const [firstJob, secondJob] = demoInboxJobs;

beforeEach(() => {
  usePathname.mockReturnValue("/demo");
  useSearchParams.mockReturnValue(new URLSearchParams());
  vi.spyOn(window, "confirm").mockReturnValue(true);
});

afterEach(() => {
  cleanup();

  // The demo must never save anything to the database.
  for (const action of Object.values(actions)) {
    expect(action).not.toHaveBeenCalled();
  }
});

function openInbox() {
  return render(
    <DemoLayout>
      <DemoInbox />
    </DemoLayout>,
  );
}

type Page = ReturnType<typeof render>;

/** Changes the page inside the layout, as a click in the menu does. */
function goTo({ rerender }: Page, page: ReactNode) {
  rerender(<DemoLayout>{page}</DemoLayout>);
}

async function click(name: RegExp | string) {
  await userEvent.click(screen.getByRole("button", { name }));
}

function getSelectedTitle() {
  return screen.getByRole("heading", { level: 2 }).textContent;
}

function getMenuCounts() {
  const menu = within(screen.getByRole("navigation"));

  return [/to grade$/, /graded$/].map((label) =>
    parseInt(menu.queryByText(label)?.parentElement?.textContent ?? "0"),
  );
}

test("a graded job moves from the inbox to the Graded page", async () => {
  const page = openInbox();
  expect(getMenuCounts()).toEqual([12, 4]);
  expect(getSelectedTitle()).toBe(firstJob.title);

  await userEvent.type(screen.getByLabelText("Reason (optional)"), "Good team");
  await click(/^Relevant, keep it/);

  await waitFor(() => expect(getSelectedTitle()).toBe(secondJob.title));
  expect(getMenuCounts()).toEqual([11, 5]);

  goTo(page, <DemoGraded />);
  expect(getSelectedTitle()).toBe(firstJob.title); // last graded comes first
  screen.getByText(/Good team/); // throws if missing
});

test("a changed grade moves the job to the other filter", async () => {
  goTo(openInbox(), <DemoGraded />);
  const { title } = demoGradedJobs[0];
  expect(getSelectedTitle()).toBe(title);

  await click("Change grade");
  // The filter has the same name, and comes first on the page.
  await userEvent.click(
    screen.getAllByRole("button", { name: "Not relevant" })[1],
  );
  await waitFor(() => expect(getSelectedTitle()).not.toBe(title));

  await click("Not relevant");
  expect(getSelectedTitle()).toBe(title);
  expect(getMenuCounts()).toEqual([12, 4]);
});

test("a deleted job leaves the Graded page", async () => {
  goTo(openInbox(), <DemoGraded />);
  await click("Delete");

  await waitFor(() => expect(getMenuCounts()).toEqual([12, 3]));
  expect(screen.queryByText(demoGradedJobs[0].title)).toBeNull();
});

test("the demo starts over when it is opened again", async () => {
  openInbox();
  await click(/^Not relevant/);
  await waitFor(() => expect(getMenuCounts()).toEqual([11, 5]));

  cleanup();
  openInbox();
  expect(getMenuCounts()).toEqual([12, 4]);
});

test("says so when every job is graded", async () => {
  openInbox();

  for (let graded = 1; graded <= demoInboxJobs.length; graded++) {
    await click(/^Not relevant/);
    await waitFor(() =>
      expect(getMenuCounts()).toEqual([
        demoInboxJobs.length - graded,
        demoGradedJobs.length + graded,
      ]),
    );
  }

  screen.getByText(/You graded every demo job/); // throws if missing
});

test("jobs of an unselected company leave the inbox until it is selected again", async () => {
  const page = openInbox();
  goTo(page, <DemoProfile />);

  await userEvent.click(screen.getByRole("checkbox", { name: "Bluefox" }));
  await click("Save");
  await screen.findByText("Your profile is saved."); // throws if missing
  expect(getMenuCounts()).toEqual([9, 4]);

  goTo(page, <DemoInbox />);
  expect(getSelectedTitle()).toBe(secondJob.title);

  goTo(page, <DemoProfile />);
  await userEvent.click(screen.getByRole("checkbox", { name: "Bluefox" }));
  await click("Save");
  await waitFor(() => expect(getMenuCounts()).toEqual([12, 4]));
});

test("the CV has the matching skills of every job, and none of the others", () => {
  const cv = demoProfile.cv.toLowerCase();

  for (const job of [...demoInboxJobs, ...demoGradedJobs]) {
    for (const skill of job.skills) {
      expect({ skill, isInCv: cv.includes(skill.toLowerCase()) }).toEqual({
        skill,
        isInCv: job.matchingSkills.includes(skill),
      });
    }
  }
});

test("every demo job is from a company on the Profile page", () => {
  const names = demoCompanies.map(({ name }) => name);

  for (const job of [...demoInboxJobs, ...demoGradedJobs]) {
    expect(names).toContain(job.company);
  }
});

test("every demo job has its own id", () => {
  const ids = [...demoInboxJobs, ...demoGradedJobs].map((job) => job.id);

  expect(new Set(ids).size).toBe(ids.length);
});
