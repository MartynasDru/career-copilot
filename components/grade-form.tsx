"use client"; // Runs in the browser, because it reacts to clicks and typing.

import { useState } from "react";
import { gradeJob } from "@/app/actions";
import { Button } from "./button";
import { useSaving } from "./use-saving";

type GradeFormProps = {
  jobId: number;
  /** The reason saved earlier, when changing a grade. */
  savedReason?: string | null;
  onSaved?: () => void;
};

export function GradeForm({ jobId, savedReason, onSaved }: GradeFormProps) {
  const [reason, setReason] = useState(savedReason ?? "");
  const { isSaving, hasFailed, save } = useSaving();

  function saveGrade(relevant: boolean) {
    save(async () => {
      await gradeJob(jobId, { relevant, reason });
      onSaved?.();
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
        <Button onClick={() => saveGrade(true)} disabled={isSaving}>
          Relevant, keep it
        </Button>
        <Button onClick={() => saveGrade(false)} disabled={isSaving}>
          Not relevant
        </Button>
      </div>
      {hasFailed && (
        <p role="alert" className="text-red-700 dark:text-red-400">
          Your grade wasn&apos;t saved. Please try again.
        </p>
      )}
    </div>
  );
}
