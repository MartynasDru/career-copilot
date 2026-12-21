import { useState } from "react";
import { deleteJob } from "@/app/actions";
import type { GradedJob } from "@/lib/database/grades";
import { Button } from "../shared/button";
import { GradeForm } from "../shared/grade-form";
import { useSaving } from "../shared/use-saving";

export function GradedJobCard({ job }: { job: GradedJob }) {
  const [isEditing, setIsEditing] = useState(false);
  const { isSaving, hasFailed, save } = useSaving();
  const isTakenDown = job.takenDownAt !== null;

  function confirmDelete() {
    if (window.confirm(`Delete "${job.title}"? It won't come back.`)) {
      save(() => deleteJob(job.id));
    }
  }

  return (
    <li
      className={`space-y-2 rounded-lg border border-foreground/20 p-3 text-sm ${
        isTakenDown ? "bg-foreground/5" : ""
      }`}
    >
      {/* Only the text is faded, so the buttons don't look switched off. */}
      <div className={isTakenDown ? "opacity-50" : ""}>
        <h3 className="font-semibold">{job.title}</h3>
        <p>
          {job.company} · {job.location}
        </p>
        <p>
          {job.relevant ? "Saved" : "Not a fit"}
          {job.reason && `: ${job.reason}`}
        </p>
        {isTakenDown && <p>This ad was taken down.</p>}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <a
          href={job.url}
          target="_blank"
          rel="noreferrer"
          className="mr-2 underline underline-offset-4"
        >
          Open ad
        </a>
        <Button onClick={() => setIsEditing(!isEditing)} disabled={isSaving}>
          {isEditing ? "Cancel" : "Change grade"}
        </Button>
        <Button onClick={confirmDelete} disabled={isSaving}>
          Delete
        </Button>
      </div>
      {isEditing && (
        <GradeForm
          jobId={job.id}
          savedReason={job.reason}
          onSaved={() => setIsEditing(false)}
        />
      )}
      {hasFailed && (
        <p role="alert" className="text-red-700 dark:text-red-400">
          The job wasn&apos;t deleted. Please try again.
        </p>
      )}
    </li>
  );
}
