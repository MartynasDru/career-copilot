import { deleteAd } from "@/app/actions";
import type { AddedAd } from "@/lib/database/added-ads";
import { Button } from "../shared/button";
import { useSaving } from "../shared/use-saving";

/** An ad the user added. It is always relevant, so its grade can't be changed. */
export function AddedAdCard({ ad }: { ad: AddedAd }) {
  const { isSaving, hasFailed, save } = useSaving();

  function confirmDelete() {
    if (window.confirm(`Delete "${ad.title}"?`)) {
      save(() => deleteAd(ad.id));
    }
  }

  return (
    <li className="space-y-2 rounded-lg border border-foreground/20 p-3 text-sm">
      <div>
        <h3 className="font-semibold">{ad.title}</h3>
        <p>{ad.company} · Added by you</p>
        <p>
          Saved
          {ad.reason && `: ${ad.reason}`}
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <a
          href={ad.url}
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
