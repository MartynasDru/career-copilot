import { beforeEach, expect, test, vi } from "vitest";
import { deleteJob, gradeJob } from "../actions";

const { deleteGradedJob, refresh, saveGrade } = vi.hoisted(() => ({
  deleteGradedJob: vi.fn(),
  refresh: vi.fn(),
  saveGrade: vi.fn(),
}));

vi.mock("next/cache", () => ({ refresh }));
vi.mock("../../lib/database/grades", () => ({ deleteGradedJob, saveGrade }));
vi.mock("../../lib/auth/current-user", () => ({
  requireUserId: async () => 1,
}));

beforeEach(() => {
  deleteGradedJob.mockReset();
  refresh.mockReset();
  saveGrade.mockReset();
});

test.each([
  {
    name: "a reason without extra spaces",
    typed: " Good team ",
    saved: "Good team",
  },
  { name: "an empty reason as no reason", typed: "  ", saved: null },
])("saves $name", async ({ typed, saved }) => {
  await gradeJob(5, { relevant: true, reason: typed });

  expect(saveGrade).toHaveBeenCalledExactlyOnceWith(1, 5, {
    relevant: true,
    reason: saved,
  });
  expect(refresh).toHaveBeenCalledOnce();
});

test("deletes a job from the user's own list", async () => {
  await deleteJob(5);

  expect(deleteGradedJob).toHaveBeenCalledExactlyOnceWith(1, 5);
  expect(refresh).toHaveBeenCalledOnce();
});

test("refuses wrong values from the browser", async () => {
  const wrongGrade = { relevant: "yes", reason: "" } as never;

  await expect(gradeJob(5, wrongGrade)).rejects.toThrow();
  await expect(gradeJob(-1, { relevant: true, reason: "" })).rejects.toThrow();
  await expect(deleteJob("5" as never)).rejects.toThrow();

  expect(saveGrade).not.toHaveBeenCalled();
  expect(deleteGradedJob).not.toHaveBeenCalled();
});
