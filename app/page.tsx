import { Suspense } from "react";
import { getJobs } from "@/lib/greenhouse";

export default function JobsPage() {
  return (
    <main className="p-8">
      <h1 className="text-3xl font-semibold">Jobs</h1>
      {/* The heading shows at once; the list appears when Greenhouse replies. */}
      <Suspense fallback={<p className="mt-6">Loading jobs…</p>}>
        <JobList />
      </Suspense>1
    </main>
  );
}

// Runs on the server, so it can wait for the jobs without useEffect.
async function JobList() {
  const jobs = await getJobs("anthropic");

  if (jobs.length === 0) {
    return <p className="mt-6">No open jobs right now.</p>;
  }

  return (
    <ul className="mt-6 space-y-2">
      {jobs.map((job) => (
        <li key={job.id}>
          <a
            href={job.url}
            target="_blank"
            rel="noreferrer"
            className="underline-offset-4 hover:underline"
          >
            {job.title}
          </a>
        </li>
      ))}
    </ul>
  );
}
