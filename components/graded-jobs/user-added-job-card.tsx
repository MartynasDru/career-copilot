import { removeUserAddedJob } from "@/app/actions";
import type { UserAddedJob } from "@/lib/database/user-added-jobs";
import { Button } from "../shared/button";
import { ErrorMessage } from "../shared/error-message";
import { OpenAdLink } from "../shared/open-ad-link";
import { useSaving } from "../shared/hooks/use-saving";

/** A job the user found and added. It is always relevant, so its grade can't be changed. */
export function UserAddedJobCard({ job }: { job: UserAddedJob }) {
  const { isSaving, hasFailed, save } = useSaving();

  function confirmDelete() {
    if (window.confirm(`Delete "${job.title}"?`)) {
      save(() => removeUserAddedJob(job.id));
    }
  }

  return (
    <li className="space-y-2 rounded-lg border border-line bg-card p-3 text-sm">
      <div>
        <h3 className="font-semibold">{job.title}</h3>
        <p>{job.company} · Added by you</p>
        <p>
          Saved
          {job.reason && `: ${job.reason}`}
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <OpenAdLink url={job.url} />
        <Button look="quiet" onClick={confirmDelete} disabled={isSaving}>
          Delete
        </Button>
      </div>
      {hasFailed && (
        <ErrorMessage>
          The ad wasn&apos;t deleted. Please try again.
        </ErrorMessage>
      )}
    </li>
  );
}
