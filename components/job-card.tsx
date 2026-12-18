import type { CheckedJob } from "@/lib/check-jobs";
import { SkillPill } from "./skill-pill";

type JobCardProps = CheckedJob & { company: string };

export function JobCard({ company, job, check }: JobCardProps) {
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
          {company} · {job.location}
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
