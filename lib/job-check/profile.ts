import { readFile } from "node:fs/promises";
import path from "node:path";

export type Profile = {
  cv: string;
  preferences: string;
};

/** Reads the CV and "What I'm looking for" from the git-ignored data folder. */
export async function getProfile(): Promise<Profile> {
  const [cv, preferences] = await Promise.all([
    readDataFile("cv.txt"),
    readDataFile("preferences.txt"),
  ]);

  return { cv, preferences };
}

async function readDataFile(name: string) {
  let text: string;

  try {
    text = await readFile(path.join(process.cwd(), "data", name), "utf8");
  } catch (error) {
    // `cause` keeps the original error, in case the file exists but can't be read.
    throw new Error(`Couldn't read data/${name}. Does the file exist?`, {
      cause: error,
    });
  }

  // Without this, Claude would judge the job against an empty CV.
  if (text.trim() === "") {
    throw new Error(`data/${name} is empty`);
  }

  return text.trim();
}
