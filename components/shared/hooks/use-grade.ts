import { useState } from "react";
import { gradeJob } from "@/app/actions";
import { useSaving } from "./use-saving";

export type GradeOptions = {
  jobId: number;
  /** The reason saved earlier, when changing a grade. */
  savedReason?: string | null;
  onSaved?: (relevant: boolean) => void;
};

/** Holds the typed reason, and saves it together with the grade. */
export function useGrade({ jobId, savedReason, onSaved }: GradeOptions) {
  const [reason, setReason] = useState(savedReason ?? "");
  const { isSaving, hasFailed, save } = useSaving();

  function saveGrade(relevant: boolean) {
    save(async () => {
      await gradeJob(jobId, { relevant, reason });
      onSaved?.(relevant);
    });
  }

  return { reason, setReason, isSaving, hasFailed, saveGrade };
}
