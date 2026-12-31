import { useEffect, useRef, useState } from "react";
import type { JobAds } from "../job-ads-background";
import { gameJobs, getEnding } from "../utils";

const MATCH_MS = 900; // from one matching job to the next
const LANDING_MS = 2300; // the last match needs a moment to reach the stack
const DOUBLE_CLICK_MS = 500;
const READING_MS = 2000; // enough to read the reaction when nothing moves

/** Runs the login game: three jobs to grade, then an ending with matching jobs. */
export function useLoginGame(getJobAds: () => JobAds | null) {
  const [step, setStep] = useState(0);
  const [kept, setKept] = useState<typeof gameJobs>([]);
  const [isConcluded, setIsConcluded] = useState(false);
  const timers = useRef<number[]>([]);
  const finishedAt = useRef(0);

  useEffect(() => stopTimers, []);

  function stopTimers() {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  }

  function runLater(action: () => void, ms: number) {
    timers.current.push(window.setTimeout(action, ms));
  }

  function grade(isKept: boolean) {
    const job = gameJobs[step];
    const newKept = isKept ? [...kept, job] : kept;

    getJobAds()?.moveGradedJob(job, isKept);
    setKept(newKept);
    setStep(step + 1);

    if (step + 1 === gameJobs.length) finish(newKept);
  }

  function finish(keptJobs: typeof gameJobs) {
    finishedAt.current = Date.now();
    const { matches } = getEnding(keptJobs);
    const isStill = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    matches.forEach((job, index) =>
      runLater(
        () => getJobAds()?.addMatch(job),
        isStill ? 0 : (index + 1) * MATCH_MS,
      ),
    );
    runLater(
      () => setIsConcluded(true),
      isStill || matches.length === 0
        ? READING_MS
        : matches.length * MATCH_MS + LANDING_MS,
    );
  }

  function playAgain() {
    // "Play again" appears where the grade buttons were, so a double click on the
    // last job would restart the game by accident.
    if (Date.now() - finishedAt.current < DOUBLE_CLICK_MS) return;

    stopTimers(); // otherwise the old ending would show up in the new game
    getJobAds()?.clearJobs();
    setKept([]);
    setIsConcluded(false);
    setStep(0);
  }

  const { reaction, conclusion } = getEnding(kept);

  return {
    step,
    /** The job to grade, or undefined when the game has ended. */
    job: gameJobs.at(step),
    ending: isConcluded ? conclusion : reaction,
    isConcluded,
    grade,
    playAgain,
  };
}
