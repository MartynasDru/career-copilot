import { expect, test } from "vitest";
import { findTaste, gameJobs, getEnding, getLoginError } from "../utils";

test("says No access only when the account isn't allowed", () => {
  expect(getLoginError("AccessDenied")).toMatch(/^No access/);
  expect(getLoginError("OAuthCallback")).toMatch(/try again/);
  expect(getLoginError(undefined)).toBeNull();
});

const [chocolate, penguin, cat] = gameJobs;

const games = [
  {
    name: "one kept",
    kept: [penguin],
    taste: { kind: "animals", place: "Outdoors" },
    heading: "Got it. You like working with animals outdoors.",
    matches: ["Llama Tour Guide", "Whale Listener", "Duck Traffic Officer"],
  },
  {
    name: "two kept, both with animals",
    kept: [penguin, cat],
    taste: { kind: "animals", place: null },
    heading: "Got it. You like working with animals.",
    matches: [
      "Goldfish Therapist",
      "Llama Tour Guide",
      "Parrot Language Coach",
    ],
  },
  {
    name: "two kept, both from home",
    kept: [chocolate, cat],
    taste: { kind: null, place: "From home" },
    heading: "Got it. You like working from home.",
    matches: ["Pizza Critic", "Goldfish Therapist", "Ice Cream Namer"],
  },
  {
    name: "two kept with nothing in common",
    kept: [chocolate, penguin],
    taste: { kind: null, place: null },
    heading: "You’re open to a lot.",
    matches: ["Pizza Critic", "Parrot Language Coach", "Whale Listener"],
  },
  {
    name: "all kept",
    kept: gameJobs,
    taste: { kind: null, place: null },
    heading: "You’re open to a lot.",
    matches: ["Pizza Critic", "Parrot Language Coach", "Whale Listener"],
  },
  {
    name: "none kept",
    kept: [],
    taste: null,
    heading: "Picky? Good. So is the penguin.",
    matches: [],
  },
];

test.each(games)("finds what the jobs have in common: $name", (game) => {
  expect(findTaste(game.kept)).toEqual(game.taste);
});

test.each(games)("the ending fits the kept jobs: $name", (game) => {
  const ending = getEnding(game.kept);

  expect(ending.reaction.heading).toBe(game.heading);
  expect(ending.conclusion).toEqual({
    heading: "Now imagine this with jobs that actually exist.",
    text:
      game.kept.length > 0
        ? "That’s Career Copilot. Three clicks and it already gets you."
        : "That’s Career Copilot. It says no to the bad ones, so you don’t have to.",
  });
  expect(ending.matches.map((job) => job.title)).toEqual(game.matches);
});
