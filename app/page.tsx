import { Suspense } from "react";
import { GradedList } from "@/components/graded-list";
import { JobList } from "@/components/job-list";

export default function JobsPage() {
  return (
    <main className="max-w-3xl p-8">
      <h1 className="text-3xl font-semibold">Jobs</h1>
      {/* The heading shows at once; the cards appear when the database answers. */}
      <Suspense fallback={<p className="mt-6">Loading jobs…</p>}>
        <JobList />
        <GradedList />
      </Suspense>
    </main>
  );
}
