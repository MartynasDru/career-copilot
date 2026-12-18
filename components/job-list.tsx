import { checkFirstJobs } from "@/lib/check-jobs";
import { getJobs } from "@/lib/greenhouse";
import { JobCard } from "./job-card";

// Temporary: the company list replaces these in COPILOT-8.
const BOARD_ID = "anthropic";
const COMPANY = "Anthropic";

// Runs on the server, so it can wait for the jobs without useEffect.
export async function JobList() {
  const jobs = await getJobs(BOARD_ID);

  if (jobs.length === 0) {
    return <p className="mt-6">No open jobs right now.</p>;
  }

  const checkedJobs = await checkFirstJobs(BOARD_ID, jobs);

  return (
    <ul className="mt-6 space-y-4">
      {checkedJobs.map(({ job, check }) => (
        <JobCard key={job.id} company={COMPANY} job={job} check={check} />
      ))}
    </ul>
  );
}
