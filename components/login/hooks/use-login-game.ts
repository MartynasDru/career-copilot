import { useEffect, useRef, useState } from "react";
import type { JobAds } from "../job-ads-background";
import { gameJobs, getEnding } from "../utils";

const MATCH_MS = 900; // from one matching job to the next

/** Runs the login game: three jobs to grade, then an ending with matching jobs. */
export function useLoginGame(getJobAds: () => JobAds | null) {
  const [step, setStep] = useState(0);
  const [kept, setKept] = useState<typeof gameJobs>([]);
  const [hasFoundAll, setHasFoundAll] = useState(false);
  const timers = useRef<number[]>([]);

  useEffect(() => stopTimers, []);

  function stopTimers() {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  }

  function runLater(action: () => void, ms: number) {
    // Without movement there is nothing to wait for.
    const isStill = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    timers.current.push(window.setTimeout(action, isStill ? 0 : ms));
  }

  function grade(isKept: boolean) {
    const job = gameJobs[step];
    const newKept = isKept ? [...kept, job] : kept;

    getJobAds()?.moveGradedJob(job, isKept);
    setKept(newKept);
    setStep(step + 1);

    if (step + 1 === gameJobs.length) findMatches(newKept);
  }

  function findMatches(keptJobs: typeof gameJobs) {
    const { matches } = getEnding(keptJobs);

    matches.forEach((job, index) =>
      runLater(() => getJobAds()?.addMatch(job), (index + 1) * MATCH_MS),
    );
    runLater(
      () => setHasFoundAll(true),
      // The last match needs a moment to reach the stack.
      matches.length === 0 ? 1200 : (matches.length + 1) * MATCH_MS + 2300,
    );
  }

  function playAgain() {
    stopTimers();
    getJobAds()?.clearJobs();
    setKept([]);
    setHasFoundAll(false);
    setStep(0);
  }

  return {
    step,
    /** The job to grade, or undefined when the game has ended. */
    job: gameJobs.at(step),
    ending: getEnding(kept),
    hasFoundAll,
    grade,
    playAgain,
  };
}
