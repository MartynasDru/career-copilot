import { expect, test, vi } from "vitest";
import * as actions from "../actions";

const { work } = vi.hoisted(() => ({ work: vi.fn() }));

vi.mock("next/cache", () => ({ refresh: vi.fn() }));
// The real one stops the action by throwing, because redirect() does.
vi.mock("../../lib/auth/current-user", () => ({
  requireUserId: async () => {
    throw new Error("Not logged in");
  },
}));
vi.mock("../../lib/database/grades", () => ({
  deleteGradedJob: work,
  gradeFeedJobFromLink: work,
  saveGrade: work,
}));
vi.mock("../../lib/database/user-added-jobs", () => ({
  deleteUserAddedJob: work,
  saveUserAddedJob: work,
}));
vi.mock("../../lib/database/jobs", () => ({ findFeedJob: work }));
vi.mock("../../lib/database/profile", () => ({ saveProfile: work }));
vi.mock("../../lib/fetch-jobs/save-job-from-link", () => ({
  saveJobFromLink: work,
}));
vi.mock("../../lib/job-boards/load-ad", () => ({
  getJobId: work,
  loadAd: work,
}));
vi.mock("../../lib/read-ad/read-ad", () => ({ readAd: work }));

const url = "https://example.com/job";

const calls: Record<keyof typeof actions, () => Promise<unknown>> = {
  gradeJob: () => actions.gradeJob(5, { relevant: true, reason: "" }),
  deleteJob: () => actions.deleteJob(5),
  readAdLink: () => actions.readAdLink(url),
  readAdText: () => actions.readAdText("An ad"),
  addAd: () =>
    actions.addAd({
      url,
      adText: "An ad",
      title: "Engineer",
      company: "Bluefox",
      skills: [],
      reason: "",
    }),
  addFeedJob: () => actions.addFeedJob(5, ""),
  removeUserAddedJob: () => actions.removeUserAddedJob(5),
  updateProfile: () =>
    actions.updateProfile({
      cv: "CV",
      preferences: "Remote",
      selectedCompanyIds: [1],
    }),
};

// The type of `calls` makes TypeScript complain if a new action is missing here.
test.each(Object.entries(calls))(
  "%s does nothing for a visitor who isn't logged in",
  async (_name, call) => {
    await expect(call()).rejects.toThrow("Not logged in");
    expect(work).not.toHaveBeenCalled();
  },
);
