import { beforeEach, expect, test, vi } from "vitest";
import { askClaudeAboutJob } from "../ask-claude";
import type { PastGrade } from "../../database/past-grades";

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

test("sends the job and the profile to Claude and returns its verdict", async () => {
  const verdict = {
    skills: ["React", "TypeScript", "GraphQL"],
    matchingSkills: ["React", "TypeScript"],
    failedCriteria: [],
    reason: "Remote React role",
    relevant: true,
    neutralSummary: "Front end role in Vilnius, using React and TypeScript.",
  };
  parse.mockResolvedValue({ parsed_output: verdict });

  const result = await askClaudeAboutJob(
    "Bluefox needs React and TypeScript.",
    "Frontend Engineer",
    "Vilnius",
    [],
  );

  expect(result).toEqual(verdict);

  // Each text has to be in its own tag, so a swapped title and location fails.
  const message = parse.mock.calls[0][0].messages[0].content;
  expect(message).toContain("<ad>Bluefox needs React and TypeScript.</ad>");
  expect(message).toContain("<jt>Frontend Engineer</jt>");
  expect(message).toContain("<jl>Vilnius</jl>");
  expect(message).toContain("<cv>Frontend engineer, React and TypeScript</cv>");
  expect(message).toContain("<prf>Remote roles</prf>");
});

test("returns every failed criterion of a rejected job", async () => {
  const verdict = {
    skills: [],
    matchingSkills: [],
    failedCriteria: ["role", "location"],
    reason: "Office-only accounting role",
    relevant: false,
    neutralSummary: "Accounting role in the New York office.",
  };
  parse.mockResolvedValue({ parsed_output: verdict });

  expect(
    await askClaudeAboutJob("Bluefox is hiring.", "Accountant", "New York", []),
  ).toEqual(verdict);
});

/** The text between the <ug> tags in the message sent to Claude. */
async function getSentGrades(pastGrades: PastGrade[]) {
  parse.mockResolvedValue({ parsed_output: {} });
  await askClaudeAboutJob("Bluefox is hiring.", "Any", "Remote", pastGrades);

  const message: string = parse.mock.calls[0][0].messages[0].content;
  return message.match(/<ug>([\s\S]*)<\/ug>/)?.[1];
}

test("sends each past grade as one line", async () => {
  const sent = await getSentGrades([
    {
      jobId: 1,
      title: "Accountant",
      company: "Bluefox",
      skills: ["Excel", "SAP"],
      relevant: false,
      reason: "Not my field.\nToo much travel",
    },
    {
      jobId: 2,
      title: "Frontend Engineer",
      company: "Redowl",
      skills: ["React"],
      relevant: true,
      reason: null,
    },
    {
      jobId: null,
      title: "Web Developer",
      company: "Greyhare",
      skills: [],
      relevant: true,
      reason: null,
    },
  ]);

  expect(sent?.split("\n")).toEqual([
    "Not relevant: Accountant at Bluefox; skills: Excel, SAP; reason: Not my field. Too much travel",
    "Relevant: Frontend Engineer at Redowl; skills: React",
    "Relevant: Web Developer at Greyhare",
  ]);
});

test("says so when there are no past grades", async () => {
  expect(await getSentGrades([])).toBe("No past grades");
});

test("throws when Claude's reply can't be read, instead of returning no verdict", async () => {
  parse.mockResolvedValue({ parsed_output: null });

  await expect(
    askClaudeAboutJob("Bluefox is hiring.", "Accountant", "New York", []),
  ).rejects.toThrow("Claude failed to check this job ad");
});
