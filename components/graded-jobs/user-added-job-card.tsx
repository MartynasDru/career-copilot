import { removeUserAddedJob } from "@/app/actions";
import type { UserAddedJob } from "@/lib/database/user-added-jobs";
import { Button } from "../shared/button";
import { useSaving } from "../shared/use-saving";

/** A job the user found and added. It is always relevant, so its grade can't be changed. */
export function UserAddedJobCard({ job }: { job: UserAddedJob }) {
  const { isSaving, hasFailed, save } = useSaving();

  function confirmDelete() {
    if (window.confirm(`Delete "${job.title}"?`)) {
      save(() => removeUserAddedJob(job.id));
    }
  }

  return (
    <li className="space-y-2 rounded-lg border border-foreground/20 p-3 text-sm">
      <div>
        <h3 className="font-semibold">{job.title}</h3>
        <p>{job.company} · Added by you</p>
        <p>
          Saved
          {job.reason && `: ${job.reason}`}
        </p>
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
        <Button onClick={confirmDelete} disabled={isSaving}>
          Delete
        </Button>
      </div>
      {hasFailed && (
        <p role="alert" className="text-red-700 dark:text-red-400">
          The ad wasn&apos;t deleted. Please try again.
        </p>
      )}
    </li>
  );
}
