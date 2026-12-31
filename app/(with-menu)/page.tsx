import { Suspense } from "react";
import { GradedJobs } from "@/components/graded-jobs/graded-jobs";
import { Inbox } from "@/components/inbox/inbox";
import { PageHeader } from "@/components/shared/page-header";

export default function JobsPage() {
  return (
    <>
      <PageHeader title="Jobs" />
      <div className="mx-auto max-w-3xl px-5 pb-8">
        {/* The heading shows at once; the cards appear when the database answers. */}
        <Suspense fallback={<p className="mt-6">Loading jobs…</p>}>
          <Inbox />
          <GradedJobs />
        </Suspense>
      </div>
    </>
  );
}
