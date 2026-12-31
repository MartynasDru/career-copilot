"use client"; // Runs in the browser, because it needs the user's local date.

import type { ReactNode } from "react";
import { ErrorMessage } from "../shared/error-message";
import { useDailyCheck } from "./hooks/use-daily-check";

type DailyCheckProps = {
  /** The user's local date when a check last finished. */
  lastCheckDay: string | null;
  /** Shown when no check is running. */
  children: ReactNode;
};

/** Runs the day's check and says how it is going. */
export function DailyCheck({ lastCheckDay, children }: DailyCheckProps) {
  const state = useDailyCheck(lastCheckDay);

  if (state === "checking") {
    return (
      <p role="status" className="px-5 pt-5">
        Looking for new jobs…
      </p>
    );
  }

  return (
    <>
      {state === "failed" && (
        <div className="px-5 pt-5">
          <ErrorMessage>
            Couldn&apos;t look for new jobs. Please reload the page to try
            again.
          </ErrorMessage>
        </div>
      )}
      {children}
    </>
  );
}
