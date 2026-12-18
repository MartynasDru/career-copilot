import { Suspense } from "react";
import { getAdText, getJobs } from "@/lib/greenhouse";
import { getSkills } from "@/lib/skills";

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
            <Suspense fallback={<SkillsLine>Finding skills…</SkillsLine>}>
              <JobSkills jobId={job.id} />
            </Suspense>
          )}
        </li>
      ))}
    </ul>
  );
}

async function JobSkills({ jobId }: { jobId: number }) {
  let skills: string[];

  // Caught here, so a failed Claude call doesn't take down the whole list.
  try {
    skills = await getSkills(await getAdText(BOARD_ID, jobId));
  } catch (error) {
    console.error(error);
    return <SkillsLine>Couldn&apos;t load the skills.</SkillsLine>;
  }

  return (
    <SkillsLine>
      {skills.length > 0 ? skills.join(", ") : "No skills listed in this ad."}
    </SkillsLine>
  );
}

function SkillsLine({ children }: { children: React.ReactNode }) {
  return <p className="text-sm opacity-70">{children}</p>;
}
