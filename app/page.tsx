import { Suspense } from "react";
import { JobList } from "@/components/job-list";

export default function JobsPage() {
  return (
    <main className="max-w-3xl p-8">
      <h1 className="text-3xl font-semibold">Jobs</h1>
      {/* The heading shows at once; the cards appear when every check is done. */}
      <Suspense fallback={<p className="mt-6">Checking jobs…</p>}>
        <JobList />
      </Suspense>
    </main>
  );
}
