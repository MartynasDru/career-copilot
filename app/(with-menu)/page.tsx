import { Suspense } from "react";
import { GradedJobs } from "@/components/graded-jobs/graded-jobs";
import { Inbox } from "@/components/inbox/inbox";

export default function JobsPage() {
  return (
    // The jobs appear when the database answers.
    <Suspense fallback={<p className="p-5">Loading jobs…</p>}>
      <Inbox />
      <div className="border-t border-line">
        <div className="mx-auto max-w-3xl px-5 pb-8">
          <GradedJobs />
        </div>
      </div>
    </Suspense>
  );
}
