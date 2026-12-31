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

test("the matching jobs come one by one, then the explanation", () => {
  keepOnlyAnimals();
  screen.getByText("Looking for more like that…");
  expect(getMatches()).toEqual([]);

  wait(900);
  expect(getMatches()).toEqual(["Goldfish Therapist"]);

  wait(1800);
  expect(getMatches()).toHaveLength(3);
  expect(screen.queryByText(/That’s Career Copilot/)).toBeNull();

  wait(3200);
  screen.getByText("It found more ads that fit.");
  screen.getByText(/That’s Career Copilot/);
});

test("finds nothing when no job was kept", () => {
  click("Not relevant");
  click("Not relevant");
  click("Not relevant");
  wait(1200);

  expect(getHeading().textContent).toBe("None of these? Fair enough.");
  screen.getByText(/With real jobs, you can say why/);
  screen.getByRole("button", { name: "Play again" });
  expect(getMatches()).toEqual([]);
});

test('"Play again" starts over without the old grades', () => {
  keepOnlyAnimals();
  wait(5900);
  click("Play again");

  screen.getByText("Chocolate Taster");
  expect(jobAds.clearJobs).toHaveBeenCalledOnce();

  click("Relevant, keep it");
  click("Not relevant");
  click("Not relevant");
  expect(getHeading().textContent).toBe(
    "Got it. You like working with food from home.",
  );
});

test("with reduced motion, the ending is there at once", () => {
  setReducedMotion(true);
  keepOnlyAnimals();
  wait(0);

  expect(getMatches()).toHaveLength(3);
  screen.getByRole("button", { name: "Play again" });
});

test("the Google button works at every step", () => {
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
