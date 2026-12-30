import { expect, test, vi } from "vitest";
import { saveClaudeVerdict } from "../jobs";

const { values } = vi.hoisted(() => ({
  values: vi.fn(() => ({ onConflictDoNothing: vi.fn() })),
}));

// Tests never connect to the real database.
vi.mock("../db", () => ({ db: { insert: () => ({ values }) } }));

test.each([
  { name: "puts a job Claude picked in the inbox", relevant: true },
  { name: "keeps a job Claude rejected out of the inbox", relevant: false },
])("$name", async ({ relevant }) => {
  await saveClaudeVerdict(1, 2, {
    skills: ["React"],
    matchingSkills: ["React"],
    failedCriteria: relevant ? [] : ["location"],
    reason: "A short reason.",
    relevant,
    neutralSummary: "A front end job.",
  });

  expect(values).toHaveBeenLastCalledWith(
    expect.objectContaining({ userId: 1, jobId: 2, inInbox: relevant }),
  );
});
