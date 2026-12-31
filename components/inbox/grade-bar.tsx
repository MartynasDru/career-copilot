import { Check, X } from "lucide-react";
import { useRef, type ComponentProps } from "react";
import { Button } from "../shared/button";
import { ErrorMessage } from "../shared/error-message";
import { TextField } from "../shared/text-field";
import { useGrade } from "../shared/hooks/use-grade";
import { useGradeKeys } from "./hooks/use-grade-keys";

type GradeBarProps = {
  jobId: number;
  onGraded: () => void;
};

/** The reason and the grade buttons. The buttons stay at the bottom of the selected job. */
export function GradeBar({ jobId, onGraded }: GradeBarProps) {
  const { reason, setReason, isSaving, hasFailed, saveGrade } = useGrade({
    jobId,
    onSaved: onGraded,
  });
  const buttons = useRef<HTMLDivElement>(null);

  useGradeKeys(buttons, (relevant) => {
    if (!isSaving) saveGrade(relevant);
  });

  return (
    // On a phone, this whole box sticks to the bottom. On a computer, "contents"
    // makes the box disappear, so only the buttons stick and the reason stays
    // under the job text.
    <div className="mt-auto max-md:sticky max-md:bottom-0 max-md:space-y-3 max-md:border-t max-md:border-line max-md:bg-surface max-md:p-4 md:contents">
      <div className="md:mx-9 md:border-t md:border-line md:py-6">
        <TextField
          label="Reason (optional)"
          value={reason}
          onChange={setReason}
          disabled={isSaving}
          rows={2}
          isCompactOnPhone
        />
      </div>
      <div
        ref={buttons}
        className="space-y-3 md:sticky md:bottom-0 md:mt-auto md:border-t md:border-line md:bg-surface md:px-9 md:py-3"
      >
        {hasFailed && (
          <ErrorMessage>
            Your grade wasn&apos;t saved. Please try again.
          </ErrorMessage>
        )}
        <div className="flex gap-2">
          <GradeButton
            shortcut="R"
            onClick={() => saveGrade(true)}
            disabled={isSaving}
          >
            <Check className="size-4" />
            Relevant, keep it
          </GradeButton>
          <GradeButton
            shortcut="N"
            onClick={() => saveGrade(false)}
            disabled={isSaving}
          >
            <X className="size-4" />
            Not relevant
          </GradeButton>
        </div>
      </div>
    </div>
  );
}

type GradeButtonProps = ComponentProps<typeof Button> & {
  /** The key that does the same as the button. */
  shortcut: string;
};

function GradeButton({ shortcut, children, ...props }: GradeButtonProps) {
  return (
    <Button
      aria-keyshortcuts={shortcut} // screen readers read the key from here
      className="flex flex-1 items-center justify-center gap-2 md:max-w-52"
      {...props}
    >
      {children}
      <kbd
        aria-hidden="true"
        className="rounded bg-background px-1.5 py-0.5 font-sans text-xs text-muted max-md:hidden"
      >
        {shortcut}
      </kbd>
    </Button>
  );
}
