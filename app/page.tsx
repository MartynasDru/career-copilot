import { Suspense } from "react";
import { getAdText, getJobs, type Job } from "@/lib/greenhouse";
import { checkJob } from "@/lib/skills";

const BOARD_ID = "anthropic";

export default function JobsPage() {
  return (
    <main className="p-8">
      <h1 className="text-3xl font-semibold">Jobs</h1>
      {/* The heading shows at once; the list appears when Greenhouse replies. */}
      <Suspense fallback={<p className="mt-6">Loading jobs…</p>}>
        <JobList />
      </Suspense>
    </main>
  );
}

// Runs on the server, so it can wait for the jobs without useEffect.
async function JobList() {
  const jobs = await getJobs(BOARD_ID);

  if (jobs.length === 0) {
    return <p className="mt-6">No open jobs right now.</p>;
  }

  return (
    <ul className="mt-6 space-y-2">
      {jobs.map((job, index) => (
        <li key={job.id}>
          <a
            href={job.url}
            target="_blank"
            rel="noreferrer"
            className="underline-offset-4 hover:underline"
          >
            {job.title}
          </a>
          {/* Only the first job for now, because each one is a paid Claude call. */}
          {index === 0 && (
            <Suspense fallback={<SkillsLine>Checking this job…</SkillsLine>}>
              <JobSkills job={job} />
            </Suspense>
          )}
        </li>
      ))}
    </ul>
  );
}

async function JobSkills({ job }: { job: Job }) {
  let checkedJob;

  // Caught here, so a failed Claude call doesn't take down the whole list.
  try {
    const adText = await getAdText(BOARD_ID, job.id);
    checkedJob = await checkJob(adText, job.title, job.location);
  } catch (error) {
    console.error(error);
    return <SkillsLine>Couldn&apos;t check this job.</SkillsLine>;
  }

  const { skills, failedChecks, reason, relevant } = checkedJob;

  return (
    <>
      <SkillsLine>
        {skills.length > 0 ? skills.join(", ") : "No skills listed in this ad."}
      </SkillsLine>
      {/* Temporary: COPILOT-9 hides the answer, so it can't influence the grade. */}
      <SkillsLine>
        {relevant ? "Relevant" : "Not relevant"}: {reason}
        {failedChecks.length > 0 && ` (failed: ${failedChecks.join(", ")})`}
      </SkillsLine>
    </>
  );
}

function SkillsLine({ children }: { children: React.ReactNode }) {
  return <p className="text-sm opacity-70">{children}</p>;
}
