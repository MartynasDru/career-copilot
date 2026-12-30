import { beforeEach, expect, test, vi } from "vitest";
import { addCloseMisses } from "../add-close-misses";

const { addToInbox, countGrades, getUngradedVerdicts } = vi.hoisted(() => ({
  addToInbox: vi.fn(),
  countGrades: vi.fn(),
  getUngradedVerdicts: vi.fn(),
}));

vi.mock("../../database/inbox", () => ({
  addToInbox,
  countGrades,
  getUngradedVerdicts,
}));

const pick = { relevant: true, failedCriteria: [], inInbox: true };
const closeMiss = {
  relevant: false,
  failedCriteria: ["location"],
  inInbox: false,
};
const farMiss = {
  relevant: false,
  failedCriteria: ["role", "skills"],
  inInbox: false,
};
const addedMiss = { ...closeMiss, inInbox: true };

type TestVerdict = typeof closeMiss;

/** Saves the verdicts with the ids 1, 2, 3… */
function setVerdicts(...list: TestVerdict[]) {
  getUngradedVerdicts.mockResolvedValue(
    list.map((verdict, index) => ({ id: index + 1, ...verdict })),
  );
}

function repeat(verdict: TestVerdict, times: number) {
  return Array.from({ length: times }, () => verdict);
}

beforeEach(() => {
  addToInbox.mockReset();
  countGrades.mockReset().mockResolvedValue(0);
  getUngradedVerdicts.mockReset();
});

test("adds only jobs that failed exactly one of the criteria, newest first", async () => {
  setVerdicts(pick, pick, farMiss, closeMiss, farMiss, closeMiss, closeMiss);

  await addCloseMisses(1);

  expect(addToInbox).toHaveBeenCalledExactlyOnceWith([4, 6]);
});

test.each([
  { grades: 19, added: 8, share: "half" },
  { grades: 20, added: 2, share: "1 in 5" },
])(
  "close misses are $share of the inbox with $grades graded jobs",
  async ({ grades, added }) => {
    countGrades.mockResolvedValue(grades);
    setVerdicts(...repeat(pick, 8), ...repeat(closeMiss, 20));

    expect(await addCloseMisses(1)).toBe(added);
  },
);

test("counts the close misses that already wait in the inbox", async () => {
  setVerdicts(
    ...repeat(pick, 6),
    ...repeat(addedMiss, 4),
    ...repeat(closeMiss, 20),
  );

  expect(await addCloseMisses(1)).toBe(2);
});

test("adds up to 5 in total when there are no picks", async () => {
  setVerdicts(...repeat(closeMiss, 20));
  expect(await addCloseMisses(1)).toBe(5);

  setVerdicts(...repeat(addedMiss, 5), ...repeat(closeMiss, 15));
  expect(await addCloseMisses(1)).toBe(0);
});

test("adds nothing when the inbox already has more than enough", async () => {
  setVerdicts(pick, ...repeat(addedMiss, 4), closeMiss);

  expect(await addCloseMisses(1)).toBe(0);
  expect(addToInbox).not.toHaveBeenCalled();
});
