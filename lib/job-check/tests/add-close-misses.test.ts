import { beforeEach, expect, test, vi } from "vitest";
import { addCloseMisses } from "../add-close-misses";

const { addToInbox, countGrades, getUngradedAnswers } = vi.hoisted(() => ({
  addToInbox: vi.fn(),
  countGrades: vi.fn(),
  getUngradedAnswers: vi.fn(),
}));

vi.mock("../../database/inbox", () => ({
  addToInbox,
  countGrades,
  getUngradedAnswers,
}));

const pick = { relevant: true, failedChecks: [], inInbox: true };
const closeMiss = {
  relevant: false,
  failedChecks: ["location"],
  inInbox: false,
};
const farMiss = {
  relevant: false,
  failedChecks: ["role", "skills"],
  inInbox: false,
};
const addedMiss = { ...closeMiss, inInbox: true };

type TestAnswer = typeof closeMiss;

/** Saves the answers with the ids 1, 2, 3… */
function setAnswers(...list: TestAnswer[]) {
  getUngradedAnswers.mockResolvedValue(
    list.map((answer, index) => ({ id: index + 1, ...answer })),
  );
}

function repeat(answer: TestAnswer, times: number) {
  return Array.from({ length: times }, () => answer);
}

beforeEach(() => {
  addToInbox.mockReset();
  countGrades.mockReset().mockResolvedValue(0);
  getUngradedAnswers.mockReset();
});

test("adds only jobs that failed exactly one check, newest first", async () => {
  setAnswers(pick, pick, farMiss, closeMiss, farMiss, closeMiss, closeMiss);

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
    setAnswers(...repeat(pick, 8), ...repeat(closeMiss, 20));

    expect(await addCloseMisses(1)).toBe(added);
  },
);

test("counts the close misses that already wait in the inbox", async () => {
  setAnswers(
    ...repeat(pick, 6),
    ...repeat(addedMiss, 4),
    ...repeat(closeMiss, 20),
  );

  expect(await addCloseMisses(1)).toBe(2);
});

test("adds up to 5 in total when there are no picks", async () => {
  setAnswers(...repeat(closeMiss, 20));
  expect(await addCloseMisses(1)).toBe(5);

  setAnswers(...repeat(addedMiss, 5), ...repeat(closeMiss, 15));
  expect(await addCloseMisses(1)).toBe(0);
});

test("adds nothing when the inbox already has more than enough", async () => {
  setAnswers(pick, ...repeat(addedMiss, 4), closeMiss);

  expect(await addCloseMisses(1)).toBe(0);
  expect(addToInbox).not.toHaveBeenCalled();
});
