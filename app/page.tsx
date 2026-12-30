import Link from "next/link";
import { Suspense } from "react";
import { GradedJobs } from "@/components/graded-jobs/graded-jobs";
import { Inbox } from "@/components/inbox/inbox";
import { LogOutButton } from "@/components/login/log-out-button";

export default function JobsPage() {
  return (
    <main className="max-w-3xl p-8">
      <div className="flex items-baseline justify-between">
        <h1 className="text-3xl font-semibold">Jobs</h1>
        <div className="flex gap-4 text-sm">
          <Link href="/profile" className="underline">
            Profile
          </Link>
          <LogOutButton />
        </div>
      </div>
      {/* The heading shows at once; the cards appear when the database answers. */}
      <Suspense fallback={<p className="mt-6">Loading jobs…</p>}>
        <Inbox />
        <GradedJobs />
      </Suspense>
    </main>
  );
}
