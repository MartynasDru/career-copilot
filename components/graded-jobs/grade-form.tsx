"use client"; // Runs in the browser, because it reacts to clicks and typing.

import { Button } from "../shared/button";
import { ErrorMessage } from "../shared/error-message";
import { TextField } from "../shared/text-field";
import { useGrade, type GradeOptions } from "../shared/hooks/use-grade";

export function GradeForm({ jobId, savedReason, onSaved }: GradeOptions) {
  const { reason, setReason, isSaving, hasFailed, saveGrade } = useGrade({
    jobId,
    savedReason,
    onSaved,
  });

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
