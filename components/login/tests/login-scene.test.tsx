// @vitest-environment jsdom

import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { LoginScene } from "../login-scene";
import { SignInButton } from "../sign-in-button";
import { TryDemoLink } from "../try-demo-link";

const { jobAds, signIn } = vi.hoisted(() => ({
  jobAds: {
    moveGradedJob: vi.fn(),
    addMatch: vi.fn(),
    clearJobs: vi.fn(),
    stop: vi.fn(),
  },
  signIn: vi.fn(),
}));

vi.mock("next-auth/react", () => ({ signIn }));
// The pretend browser page can't draw, so the test only checks what it is told.
vi.mock("../job-ads-background", () => ({ startJobAds: () => jobAds }));

beforeEach(() => {
  vi.clearAllMocks();
  vi.useFakeTimers(); // so the test doesn't wait for the ending
  setReducedMotion(false);
  render(
    <LoginScene>
      <SignInButton returnTo="/graded" />
      <TryDemoLink />
    </LoginScene>,
  );
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

function setReducedMotion(matches: boolean) {
  vi.stubGlobal("matchMedia", () => ({ matches }));
}

function click(name: string) {
  fireEvent.click(screen.getByRole("button", { name }));
}

function wait(ms: number) {
  act(() => vi.advanceTimersByTime(ms));
}

function getHeading() {
  return screen.getByRole("heading", { level: 1 });
}

function getMatches() {
  return jobAds.addMatch.mock.calls.map(([job]) => job.title);
}

const conclusion = "Now imagine this with jobs that actually exist.";

function rejectAll() {
  click("Not relevant");
  click("Not relevant");
  click("Not relevant");
}

function keepOnlyAnimals() {
  click("Not relevant");
  click("Relevant, keep it");
  click("Relevant, keep it");
}

test("shows the three jobs in order, then an ending that fits the grades", () => {
  screen.getByText("Chocolate Taster"); // throws if missing
  click("Not relevant");
  screen.getByText("Penguin Counter");
  screen.getByText("Made-up job 2 of 3");
  click("Relevant, keep it");
  screen.getByText("Cat Nap Supervisor");
  click("Relevant, keep it");

  expect(getHeading().textContent).toBe(
    "Got it. You like working with animals.",
  );
  expect(
    jobAds.moveGradedJob.mock.calls.map(([job, isKept]) => [job.title, isKept]),
  ).toEqual([
    ["Chocolate Taster", false],
    ["Penguin Counter", true],
    ["Cat Nap Supervisor", true],
  ]);
});

test("the matching jobs come one by one, then the conclusion replaces the text", () => {
  keepOnlyAnimals();
  screen.getByText("Looking for more like that…");
  expect(getMatches()).toEqual([]);

  wait(900);
  expect(getMatches()).toEqual(["Goldfish Therapist"]);

  wait(1800);
  expect(getMatches()).toHaveLength(3);
  expect(getHeading().textContent).toBe(
    "Got it. You like working with animals.",
  );

  wait(2300);
  expect(getHeading().textContent).toBe(conclusion);
  screen.getByText(/Three clicks and it already gets you/);
  expect(screen.queryByText("Looking for more like that…")).toBeNull();
});

test("when no job was kept, the reaction stays for 2 seconds", () => {
  rejectAll();
  wait(1900);
  expect(getHeading().textContent).toBe("Picky? Good. So is the penguin.");

  wait(100);
  expect(getHeading().textContent).toBe(conclusion);
  screen.getByText(/It says no to the bad ones/);
  expect(getMatches()).toEqual([]);
});

test.each([
  { moment: "the reaction", ms: 1000 },
  { moment: "the conclusion", ms: 6000 },
])('"Play again" during $moment starts clean', ({ ms }) => {
  keepOnlyAnimals();
  wait(ms);
  click("Play again");

  expect(jobAds.clearJobs).toHaveBeenCalledOnce();
  jobAds.addMatch.mockClear();
  wait(10_000); // nothing from the old game may show up
  expect(getHeading().textContent).toBe("Would you apply?");
  expect(getMatches()).toEqual([]);

  click("Relevant, keep it");
  click("Not relevant");
  click("Not relevant");
  expect(getHeading().textContent).toBe(
    "Got it. You like working with food from home.",
  );
});

test("with reduced motion, the matches are there at once and the reaction stays readable", () => {
  setReducedMotion(true);
  keepOnlyAnimals();
  wait(0);
  expect(getMatches()).toHaveLength(3);

  wait(1900);
  expect(getHeading().textContent).toBe(
    "Got it. You like working with animals.",
  );

  wait(100);
  expect(getHeading().textContent).toBe(conclusion);
});

test("screen readers read out both moments", () => {
  // The same part of the page must hold both, or they stay silent.
  const liveRegion = getHeading().closest('[aria-live="polite"]');

  rejectAll();
  expect(liveRegion?.textContent).toContain("Picky?");

  wait(2000);
  expect(liveRegion?.textContent).toContain(conclusion);
  expect(document.activeElement).toBe(getHeading()); // the focus isn't lost
});

test("the Google button and the demo link work at every step", () => {
  const steps = [
    () => {},
    () => click("Not relevant"),
    () => click("Relevant, keep it"),
    () => click("Relevant, keep it"),
    () => wait(5900),
  ];

  steps.forEach((goToStep, index) => {
    goToStep();
    click("Sign in with Google");
    expect(signIn).toHaveBeenCalledTimes(index + 1);
    expect(
      screen.getByRole("link", { name: "Try the demo" }).getAttribute("href"),
    ).toBe("/demo");
  });
  expect(signIn).toHaveBeenLastCalledWith(
    "google",
    { callbackUrl: "/graded" },
    { prompt: "select_account" },
  );
});

test("keyboard users keep their place", () => {
  expect(document.activeElement).toBe(document.body); // nothing jumps at the start

  click("Not relevant");
  expect(document.activeElement?.textContent).toBe("Relevant, keep it");

  click("Not relevant");
  click("Not relevant");
  expect(document.activeElement).toBe(getHeading());
});

test("a double click on the last job doesn't restart the game", () => {
  rejectAll();
  wait(200);
  click("Play again");
  expect(getHeading().textContent).toBe("Picky? Good. So is the penguin.");
});
