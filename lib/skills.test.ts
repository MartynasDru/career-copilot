import { beforeEach, expect, test, vi } from "vitest";
import { getSkills } from "./skills";

// vi.mock runs before everything else in this file, so the fake it uses
// has to be created with vi.hoisted.
const { parse } = vi.hoisted(() => ({ parse: vi.fn() }));

// Replaces the real Claude client, so tests are free and need no key.
vi.mock("@anthropic-ai/sdk", () => ({
  default: class {
    messages = { parse };
  },
}));

beforeEach(() => {
  parse.mockReset();
});

test("sends the ad to Claude and returns the skills as a list", async () => {
  parse.mockResolvedValue({
    parsed_output: { skills: ["React", "TypeScript"] },
  });

  const skills = await getSkills("Bluefox needs React and TypeScript.");

  expect(skills).toEqual(["React", "TypeScript"]);
  expect(parse).toHaveBeenCalledWith(
    expect.objectContaining({
      messages: [
        {
          role: "user",
          content: "<ad>Bluefox needs React and TypeScript.</ad>",
        },
      ],
    }),
  );
});

test("returns an empty list when the ad asks for no skills", async () => {
  parse.mockResolvedValue({ parsed_output: { skills: [] } });

  expect(await getSkills("Bluefox is hiring.")).toEqual([]);
});

test("throws when Claude's reply can't be read, instead of returning no skills", async () => {
  parse.mockResolvedValue({ parsed_output: null });

  await expect(getSkills("Bluefox is hiring.")).rejects.toThrow(
    "Claude failed to parse skills",
  );
});
