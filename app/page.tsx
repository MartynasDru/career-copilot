import { Suspense } from "react";
import { checkFirstJobs, type CheckedJob } from "@/lib/check-jobs";
import { getJobs } from "@/lib/greenhouse";

// Temporary: the company list replaces these in COPILOT-8.
const BOARD_ID = "anthropic";
const COMPANY = "Anthropic";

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

// Runs on the server, so it can wait for the jobs without useEffect.
async function JobList() {
  const jobs = await getJobs(BOARD_ID);

  if (jobs.length === 0) {
    return <p className="mt-6">No open jobs right now.</p>;
  }

  const checkedJobs = await checkFirstJobs(BOARD_ID, jobs);

  return (
    <ul className="mt-6 space-y-4">
      {checkedJobs.map((checkedJob) => (
        <JobCard key={checkedJob.job.id} {...checkedJob} />
      ))}
    </ul>
  );
}

function JobCard({ job, check }: CheckedJob) {
  return (
    <li className="space-y-3 rounded-lg border border-foreground/20 p-4">
      <div>
        <h2 className="font-semibold">
          <a
            href={job.url}
            target="_blank"
            rel="noreferrer"
            className="underline-offset-4 hover:underline"
          >
            {job.title}
          </a>
        </h2>
        <p className="text-sm opacity-70">
          {COMPANY} · {job.location}
          {check?.salary && ` · ${check.salary}`}
        </p>
      </div>
      {check ? (
        <CheckDetails check={check} />
      ) : (
        <p className="text-sm">Couldn&apos;t check this job</p>
      )}
    </li>
  );
}

function CheckDetails({ check }: { check: NonNullable<CheckedJob["check"]> }) {
  const { skills, matchingSkills, neutralSummary } = check;
  const { relevant, reason, failedChecks } = check;

  return (
    <>
      {skills.length > 0 && (
        <ul className="flex flex-wrap gap-2 text-sm">
          {/* A Set drops repeated names, in case Claude lists a skill twice. */}
          {[...new Set(skills)].map((skill) => (
            <SkillPill
              key={skill}
              name={skill}
              isMine={matchingSkills.includes(skill)}
            />
          ))}
        </ul>
      )}
      <p>{neutralSummary}</p>
      {/* Temporary: COPILOT-9 hides the answer, so it can't influence the grade. */}
      <p className="text-sm opacity-70">
        {relevant ? "Relevant" : "Not relevant"}: {reason}
        {failedChecks.length > 0 && ` (failed: ${failedChecks.join(", ")})`}
      </p>
    </>
  );
}

function SkillPill({ name, isMine }: { name: string; isMine: boolean }) {
  const color = isMine
    ? "bg-green-100 text-green-900 dark:bg-green-900 dark:text-green-100"
    : "bg-foreground/10";

  return <li className={`rounded-full px-3 py-1 ${color}`}>{name}</li>;
}
