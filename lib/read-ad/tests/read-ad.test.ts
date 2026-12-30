import { beforeEach, expect, test, vi } from "vitest";
import { readAd } from "../read-ad";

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

test("sends the ad to Claude and returns its details", async () => {
  const details = {
    title: "Frontend Engineer",
    company: "Bluefox",
    skills: ["React"],
  };
  parse.mockResolvedValue({ parsed_output: details });

  expect(await readAd("Bluefox needs React.")).toEqual(details);
  expect(parse.mock.calls[0][0].messages[0].content).toBe(
    "<ad>Bluefox needs React.</ad>",
  );
});

test("throws when Claude's reply can't be read", async () => {
  parse.mockResolvedValue({ parsed_output: null });

  await expect(readAd("Bluefox is hiring.")).rejects.toThrow(
    "Claude failed to read this job ad",
  );
});
