import { useEffect, useRef } from "react";
import { Button } from "../shared/button";
import { useLoginGame } from "./hooks/use-login-game";
import type { JobAds } from "./job-ads-background";
import { gameJobs } from "./utils";

type LoginGameProps = {
  /** Gets the moving background, which shows the graded and matching jobs. */
  getJobAds: () => JobAds | null;
};

/** Shows what the app does: the visitor grades three made-up jobs, and it finds similar ones. */
export function LoginGame({ getJobAds }: LoginGameProps) {
  const { step, job, ending, hasFoundAll, grade, playAgain } =
    useLoginGame(getJobAds);
  const heading = useRef<HTMLHeadingElement>(null);
  const keepButton = useRef<HTMLButtonElement>(null);
  const focusedStep = useRef(0);

  // The clicked button can disappear, so keyboard users get a new place to
  // continue from. Not when the page opens, because nothing was clicked yet.
  useEffect(() => {
    if (focusedStep.current === step) return;
    focusedStep.current = step;
    (keepButton.current ?? heading.current)?.focus({ preventScroll: true });
  }, [step]);

  return (
    <div
      aria-live="polite" // screen readers read out each change
      // As tall as the tallest step, so the card doesn't jump.
      className="mt-5 flex min-h-60 flex-col justify-center max-sm:mt-3.5 max-sm:min-h-64"
    >
      <h1
        ref={heading}
        tabIndex={-1} // lets the code above focus it
        className="mb-3.5 text-2xl font-semibold text-balance outline-none"
      >
        {job ? "Would you apply?" : ending.heading}
      </h1>
      {job ? (
        <>
          <div className="mb-3 rounded-lg border border-line bg-card px-4 py-3.5">
            <p className="font-semibold">{job.title}</p>
            <p className="text-sm text-muted">{job.place}</p>
            <p className="text-sm text-muted">{job.skills}</p>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Button
              ref={keepButton}
              onClick={() => grade(true)}
              className="max-sm:px-2"
            >
              Relevant, keep it
            </Button>
            <Button onClick={() => grade(false)} className="max-sm:px-2">
              Not relevant
            </Button>
          </div>
          <p className="mt-3 text-sm text-muted">
            Made-up job {step + 1} of {gameJobs.length}
          </p>
        </>
      ) : (
        <>
          <p className="text-sm text-muted">
            {hasFoundAll && ending.matches.length > 0
              ? "It found more ads that fit."
              : ending.text}
          </p>
          {hasFoundAll && (
            <>
              <p className="mt-3.5 mb-1.5">
                That’s Career Copilot. It does this with real jobs in your
                field, and learns from your grades.
              </p>
              <button
                type="button"
                onClick={playAgain}
                className="min-h-11 cursor-pointer self-start text-sm font-medium text-accent hover:text-foreground"
              >
                Play again
              </button>
            </>
          )}
        </>
      )}
    </div>
  );
}
