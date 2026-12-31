"use client"; // Runs in the browser, so a job opens without waiting for the server.

import type { ReactNode } from "react";
import type { InboxJob } from "@/lib/database/inbox";
import { PageHeader } from "../shared/page-header";
import { JobList } from "./job-list";
import { OpenJob } from "./open-job";
import { useOpenJob } from "./hooks/use-open-job";

type InboxViewProps = {
  jobs: InboxJob[];
  /** Messages above the list, e.g. "Looking for new jobs…". */
  children: ReactNode;
};

/** The list and the open job: side by side on a computer, one at a time on a phone. */
export function InboxView({ jobs, children }: InboxViewProps) {
  const { openJob, isInAddress, openNextJob } = useOpenJob(jobs);

  return (
    // As tall as the screen, minus the layout's 0.5rem gap above and below.
    <div className="md:flex md:h-[calc(100dvh-1rem)]">
      <div className="flex flex-col border-line md:w-2/5 md:max-w-104 md:border-r">
        <PageHeader title="Inbox">
          {/* Only on a phone. On a computer, the number is in the menu. */}
          {jobs.length > 0 && (
            <p className="text-sm text-accent md:hidden">
              {jobs.length} to grade
            </p>
          )}
        </PageHeader>
        <div className="min-h-0 flex-1 overflow-y-auto">
          {children}
          {openJob && <JobList jobs={jobs} openJobId={openJob.id} />}
        </div>
      </div>
      {openJob && (
        <OpenJob
          key={openJob.id} // a new job starts at the top, with an empty reason
          job={openJob}
          isFullScreenOnPhone={isInAddress}
          onGraded={openNextJob}
        />
      )}
    </div>
  );
}
