"use client"; // Runs in the browser, because it reacts to clicks and typing.

import { useState } from "react";
import { gradeJob } from "@/app/actions";
import { Button } from "./button";
import { ErrorMessage } from "./error-message";
import { TextField } from "./text-field";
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
      <TextField
        label="Reason (optional)"
        value={reason}
        onChange={setReason}
        disabled={isSaving}
        rows={2}
      />
      <div className="flex flex-wrap gap-2">
        <Button onClick={() => saveGrade(true)} disabled={isSaving}>
          Relevant, keep it
        </Button>
        <Button onClick={() => saveGrade(false)} disabled={isSaving}>
          Not relevant
        </Button>
      </div>
      {hasFailed && (
        <ErrorMessage>
          Your grade wasn&apos;t saved. Please try again.
        </ErrorMessage>
      )}
    </div>
  );
}
