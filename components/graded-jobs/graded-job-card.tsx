import { useState } from "react";
import { deleteJob } from "@/app/actions";
import type { GradedJob } from "@/lib/database/grades";
import { Button } from "../shared/button";
import { ErrorMessage } from "../shared/error-message";
import { GradeForm } from "../shared/grade-form";
import { OpenAdLink } from "../shared/open-ad-link";
import { useSaving } from "../shared/hooks/use-saving";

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
      className={`space-y-2 rounded-lg border border-line p-3 text-sm ${
        isTakenDown ? "" : "bg-card"
      }`}
    >
      {/* Only the text is grey, so the buttons don't look switched off. */}
      <div className={isTakenDown ? "text-muted" : ""}>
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
      <div className="flex flex-wrap items-center gap-3">
        <OpenAdLink url={job.url} />
        <Button onClick={() => setIsEditing(!isEditing)} disabled={isSaving}>
          {isEditing ? "Cancel" : "Change grade"}
        </Button>
        <Button look="quiet" onClick={confirmDelete} disabled={isSaving}>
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
        <ErrorMessage>
          The job wasn&apos;t deleted. Please try again.
        </ErrorMessage>
      )}
    </li>
  );
}
