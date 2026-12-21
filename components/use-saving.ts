import { useState, useTransition } from "react";

/** Runs a change on the server, and tells if it is still running or has failed. */
export function useSaving() {
  const [hasFailed, setHasFailed] = useState(false);
  // isSaving stays true until the change is saved and the page is updated.
  const [isSaving, startSaving] = useTransition();

  function save(action: () => Promise<void>) {
    setHasFailed(false);
    startSaving(async () => {
      try {
        await action();
      } catch {
        setHasFailed(true);
      }
    });
  }

  return { isSaving, hasFailed, save };
}
