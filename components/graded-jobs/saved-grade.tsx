import { useContext, useState } from "react";
import { deleteJob, removeUserAddedJob } from "@/app/actions";
import { Button } from "../shared/button";
import { DemoContext } from "../shared/demo-context";
import { ErrorMessage } from "../shared/error-message";
import { useSaving } from "../shared/hooks/use-saving";
import { GradeForm } from "./grade-form";
import type { ShownJob } from "./utils";

type SavedGradeProps = {
  job: ShownJob;
  onRegraded: (relevant: boolean) => void;
  onDeleted: () => void;
};

/** The user's grade and reason, with buttons to change the grade or delete the job. */
export function SavedGrade({ job, onRegraded, onDeleted }: SavedGradeProps) {
  const [isEditing, setIsEditing] = useState(false);
  const { isSaving, hasFailed, save } = useSaving();
  const demo = useContext(DemoContext);

  function confirmDelete() {
    // A user-added job can be added again, a feed job is gone from the inbox.
    const warning = job.isUserAdded ? "" : " It won't come back.";
    if (!window.confirm(`Delete "${job.title}"?${warning}`)) return;

    save(async () => {
      const deleteFeedJob = demo?.deleteJob ?? deleteJob;

      await (job.isUserAdded ? removeUserAddedJob : deleteFeedJob)(
        job.databaseId,
      );
      onDeleted();
    });
  }

  return (
    <div className="mx-5 space-y-4 border-t border-line py-6 md:mx-9">
      {job.isTakenDown && (
        <p className="text-sm text-muted">This ad was taken down.</p>
      )}
      <p className="max-w-prose">
        <span
          className={job.relevant ? "font-medium text-positive" : "font-medium"}
        >
          {job.relevant ? "Relevant" : "Not relevant"}
        </span>
        {job.reason && `: ${job.reason}`}
      </p>
      <div className="flex flex-wrap gap-2">
        {/* A user-added job is always relevant, so its grade can't be changed. */}
        {!job.isUserAdded && (
          <Button onClick={() => setIsEditing(!isEditing)} disabled={isSaving}>
            {isEditing ? "Cancel" : "Change grade"}
          </Button>
        )}
        <Button look="quiet" onClick={confirmDelete} disabled={isSaving}>
          Delete
        </Button>
      </div>
      {isEditing && (
        <GradeForm
          jobId={job.databaseId}
          savedReason={job.reason}
          onSaved={(relevant) => {
            setIsEditing(false);
            onRegraded(relevant);
          }}
        />
      )}
      {hasFailed && (
        <ErrorMessage>
          The job wasn&apos;t deleted. Please try again.
        </ErrorMessage>
      )}
    </div>
  );
}
