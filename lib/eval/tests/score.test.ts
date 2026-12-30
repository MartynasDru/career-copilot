import { expect, test } from "vitest";
import { getScore } from "../score";

function createResult(title: string, myGrade: boolean, claudeVerdict: boolean) {
  return { title, company: "Bluefox", myGrade, claudeVerdict, reason: "Any" };
}

test("counts matches and lists each kind of mistake", () => {
  const missed = createResult("Missed", true, false);
  const letThrough1 = createResult("Let through 1", false, true);
  const letThrough2 = createResult("Let through 2", false, true);

  expect(
    getScore([
      createResult("Both yes 1", true, true),
      createResult("Both yes 2", true, true),
      createResult("Both no", false, false),
      missed,
      letThrough1,
      letThrough2,
    ]),
  ).toEqual({
    matches: 3,
    missedGoodJobs: [missed],
    badJobsLetThrough: [letThrough1, letThrough2],
  });
});

test("returns zero matches and no mistakes when there are no results", () => {
  expect(getScore([])).toEqual({
    matches: 0,
    missedGoodJobs: [],
    badJobsLetThrough: [],
  });
});
