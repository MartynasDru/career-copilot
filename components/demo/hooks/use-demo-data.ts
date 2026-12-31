import { createContext, useContext, useMemo, useState } from "react";
import type { GradedJob } from "@/lib/database/grades";
import type { InboxJob } from "@/lib/database/inbox";
import type { Profile } from "@/lib/database/profile";
import type { Demo } from "../../shared/demo-context";
import { demoGradedJobs, demoInboxJobs } from "../demo-jobs";
import { demoCompanies, demoProfile } from "../demo-profile-data";

type DemoData = {
  inboxJobs: InboxJob[];
  gradedJobs: GradedJob[];
  profile: Profile;
};

/** Gives the demo pages and the menu the same jobs and profile. */
export const DemoDataContext = createContext<DemoData | null>(null);

/** The demo's jobs and profile, for a page inside DemoLayout. */
export function useDemoData() {
  const data = useContext(DemoDataContext);

  if (!data) throw new Error("useDemoData only works inside DemoLayout");

  return data;
}

/** Keeps the demo's data in the browser's memory, so a page reload starts over. */
export function useDemoState() {
  const [data, setData] = useState<DemoData>({
    inboxJobs: demoInboxJobs,
    gradedJobs: demoGradedJobs,
    profile: demoProfile,
  });

  const demo = useMemo<Demo>(
    () => ({
      gradeJob(jobId, { relevant, reason }) {
        const grade = { relevant, reason: reason.trim() || null };
        const gradedAt = new Date().toISOString();

        setData(({ inboxJobs, gradedJobs, profile }) => ({
          profile,
          inboxJobs: inboxJobs.filter((job) => job.id !== jobId),
          gradedJobs: [
            ...inboxJobs
              .filter((job) => job.id === jobId)
              .map((job) => ({
                ...job,
                ...grade,
                gradedAt,
                takenDownAt: null,
              })),
            // A changed grade keeps its first date, as in the real app.
            ...gradedJobs.map((job) =>
              job.id === jobId ? { ...job, ...grade } : job,
            ),
          ],
        }));
      },
      deleteJob(jobId) {
        setData((current) => ({
          ...current,
          gradedJobs: current.gradedJobs.filter((job) => job.id !== jobId),
        }));
      },
      saveProfile(profile) {
        setData((current) => ({ ...current, profile }));
      },
    }),
    [],
  );

  // As in the real app, jobs of an unselected company leave the inbox, and come
  // back when it is selected again.
  const selectedCompanies = demoCompanies
    .filter(({ id }) => data.profile.selectedCompanyIds.includes(id))
    .map(({ name }) => name);
  const inboxJobs = data.inboxJobs.filter((job) =>
    selectedCompanies.includes(job.company),
  );

  return { data: { ...data, inboxJobs }, demo };
}
