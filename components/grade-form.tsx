"use client"; // Runs in the browser, because it reacts to clicks and typing.

import { useState, useTransition } from "react";
import { gradeJob } from "@/app/actions";

const buttonStyle =
  "cursor-pointer rounded-md border border-foreground/20 px-3 py-1.5 hover:bg-foreground/10 disabled:cursor-default disabled:opacity-50";

export function GradeForm({ jobId }: { jobId: number }) {
  const [reason, setReason] = useState("");
  const [hasFailed, setHasFailed] = useState(false);
  // isSaving stays true until the grade is saved and the page is updated.
  const [isSaving, startSaving] = useTransition();

  function save(relevant: boolean) {
    setHasFailed(false);
    startSaving(async () => {
      try {
        await gradeJob(jobId, { relevant, reason });
      } catch {
        setHasFailed(true);
      }
    });
  }

  return (
    <div className="space-y-3 text-sm">
      <label className="block">
        Reason (optional)
        <textarea
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          disabled={isSaving}
          rows={2}
          className="mt-1 block w-full rounded-md border border-foreground/20 p-2"
        />
      </label>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => save(true)}
          disabled={isSaving}
          className={buttonStyle}
        >
          Relevant, keep it
        </button>
        <button
          type="button"
          onClick={() => save(false)}
          disabled={isSaving}
          className={buttonStyle}
        >
          Not relevant
        </button>
      </div>
      {hasFailed && (
        <p role="alert" className="text-red-700 dark:text-red-400">
          Your grade wasn&apos;t saved. Please try again.
        </p>
      )}
    </div>
  );
}
