import { beforeEach, expect, test, vi } from "vitest";
import { askClaudeAboutJob } from "../ask-claude";

// vi.mock runs before everything else in this file, so the fake it uses
// has to be created with vi.hoisted.
const { parse } = vi.hoisted(() => ({ parse: vi.fn() }));

// Replaces the real Claude client, so tests are free and need no key.
vi.mock("@anthropic-ai/sdk", () => ({
  default: class {
    messages = { parse };
  },
}));

// Replaces the real profile, so tests never read the personal files.
vi.mock("../profile", () => ({
  getProfile: async () => ({
    cv: "Frontend engineer, React and TypeScript",
    preferences: "Remote roles",
  }),
}));

beforeEach(() => {
  parse.mockReset();
});

test("sends the job and the profile to Claude and returns its answer", async () => {
  const answer = {
    skills: ["React", "TypeScript", "GraphQL"],
    matchingSkills: ["React", "TypeScript"],
    failedChecks: [],
    reason: "Remote React role",
    relevant: true,
    neutralSummary: "Front end role in Vilnius, using React and TypeScript.",
  };
  parse.mockResolvedValue({ parsed_output: answer });

  const result = await askClaudeAboutJob(
    "Bluefox needs React and TypeScript.",
    "Frontend Engineer",
    "Vilnius",
  );

  expect(result).toEqual(answer);

  // Each text has to be in its own tag, so a swapped title and location fails.
  const message = parse.mock.calls[0][0].messages[0].content;
  expect(message).toContain("<ad>Bluefox needs React and TypeScript.</ad>");
  expect(message).toContain("<jt>Frontend Engineer</jt>");
  expect(message).toContain("<jl>Vilnius</jl>");
  expect(message).toContain("<cv>Frontend engineer, React and TypeScript</cv>");
  expect(message).toContain("<prf>Remote roles</prf>");
});

test("returns every failed check of a rejected job", async () => {
  const answer = {
    skills: [],
    matchingSkills: [],
    failedChecks: ["role", "location"],
    reason: "Office-only accounting role",
    relevant: false,
    neutralSummary: "Accounting role in the New York office.",
  };
  parse.mockResolvedValue({ parsed_output: answer });

  expect(
    await askClaudeAboutJob("Bluefox is hiring.", "Accountant", "New York"),
  ).toEqual(answer);
});

test("throws when Claude's reply can't be read, instead of returning no answer", async () => {
  parse.mockResolvedValue({ parsed_output: null });

  await expect(
    askClaudeAboutJob("Bluefox is hiring.", "Accountant", "New York"),
  ).rejects.toThrow("Claude failed to check this job ad");
});
