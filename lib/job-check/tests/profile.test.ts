import path from "node:path";
import { beforeEach, expect, test, vi } from "vitest";
import { getProfile } from "../profile";

const { readFile } = vi.hoisted(() => ({ readFile: vi.fn() }));

// Replaces real file reading, so tests never touch the personal files.
vi.mock("node:fs/promises", () => ({ readFile, default: { readFile } }));

// Makes the data folder look like it holds only these files.
function fakeFiles(files: Record<string, string>) {
  readFile.mockImplementation(async (filePath: string) => {
    const name = path.basename(filePath);
    if (!(name in files)) throw new Error("ENOENT");
    return files[name];
  });
}

beforeEach(() => {
  readFile.mockReset();
});

test("returns the CV and the preferences", async () => {
  fakeFiles({
    "cv.txt": "Frontend engineer, React\n",
    "preferences.txt": "Remote roles\n",
  });

  expect(await getProfile()).toEqual({
    cv: "Frontend engineer, React",
    preferences: "Remote roles",
  });
});

test("names the file that is missing", async () => {
  fakeFiles({ "cv.txt": "Frontend engineer, React" });

  await expect(getProfile()).rejects.toThrow(
    "Couldn't read data/preferences.txt. Does the file exist?",
  );
});

test("throws when a file is empty", async () => {
  fakeFiles({ "cv.txt": " \n", "preferences.txt": "Remote roles" });

  await expect(getProfile()).rejects.toThrow("data/cv.txt is empty");
});
